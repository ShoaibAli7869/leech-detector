"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

/* ─── Types ──────────────────────────────────────────── */
interface AuthUser {
  email: string;
  name: string;
  picture: string;
  accessToken: string;
  expiresAt: number; // epoch ms
}

type AuthError =
  | "permission_denied"
  | "network_error"
  | null;

interface AuthContextValue {
  user: AuthUser | null;
  error: AuthError;
  isLoading: boolean;
  signIn: () => void;
  signOut: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/* ─── Constants ──────────────────────────────────────── */
const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
const SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
].join(" ");

const SESSION_KEY = "leech_detector_session";

/* ─── Helpers ────────────────────────────────────────── */
function storeSession(user: AuthUser) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {
    // sessionStorage unavailable — silent
  }
}

function loadSession(): AuthUser | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const user: AuthUser = JSON.parse(raw);
    // If token is expired, silently clear and return null
    if (Date.now() >= user.expiresAt) {
      sessionStorage.removeItem(SESSION_KEY);
      return null;
    }
    return user;
  } catch {
    return null;
  }
}

function clearSession() {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // silent
  }
}

/* ─── Provider ───────────────────────────────────────── */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [error, setError] = useState<AuthError>(null);
  const [isLoading, setIsLoading] = useState(false);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // On mount: restore session (silently clear if expired)
  useEffect(() => {
    const saved = loadSession();
    if (saved) {
      setUser(saved);
    }
  }, []);

  // Periodically check token expiry while user is signed in
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      if (Date.now() >= user.expiresAt) {
        // Silently clear — no error shown
        setUser(null);
        clearSession();
      }
    }, 30_000);
    return () => clearInterval(interval);
  }, [user]);

  const clearError = useCallback(() => setError(null), []);

  const signOut = useCallback(() => {
    setUser(null);
    clearSession();
    setError(null);
    // Stop any active polling
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    setIsLoading(false);
  }, []);

  const signIn = useCallback(() => {
    if (!CLIENT_ID) {
      console.error("NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set");
      return;
    }

    setIsLoading(true);
    setError(null);

    const redirectUri = window.location.origin;
    const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authUrl.searchParams.set("client_id", CLIENT_ID);
    authUrl.searchParams.set("redirect_uri", redirectUri);
    authUrl.searchParams.set("response_type", "token");
    authUrl.searchParams.set("scope", SCOPES);
    authUrl.searchParams.set("prompt", "consent");
    authUrl.searchParams.set("include_granted_scopes", "true");

    const width = 500;
    const height = 600;
    const left = window.screenX + (window.innerWidth - width) / 2;
    const top = window.screenY + (window.innerHeight - height) / 2;

    const popup = window.open(
      authUrl.toString(),
      "google-auth",
      `width=${width},height=${height},left=${left},top=${top},popup=yes`
    );

    if (!popup) {
      setIsLoading(false);
      return; // Popup blocked — silent fail
    }

    // Poll the popup for the redirect with the access token.
    // Google sets Cross-Origin-Opener-Policy, so popup.closed and
    // popup.location may throw. We handle this gracefully.
    let popupClosed = false;

    const pollTimer = setInterval(() => {
      // First, safely check if the popup was closed
      try {
        popupClosed = popup.closed;
      } catch {
        // COOP blocks access — we can't tell if it's closed.
        // Keep polling; the origin check below will catch a redirect.
      }

      if (popupClosed) {
        clearInterval(pollTimer);
        pollTimerRef.current = null;
        setIsLoading(false);
        return;
      }

      // Then, check if popup has redirected back to our origin
      try {
        if (popup.location.origin === window.location.origin) {
          const hash = popup.location.hash;
          const search = popup.location.search;
          popup.close();
          clearInterval(pollTimer);
          pollTimerRef.current = null;

          if (!hash) {
            // No hash — check for error in query params
            const params = new URLSearchParams(search);
            const err = params.get("error");
            if (err === "access_denied") {
              setError("permission_denied");
            }
            setIsLoading(false);
            return;
          }

          const params = new URLSearchParams(hash.substring(1));
          const accessToken = params.get("access_token");
          const expiresIn = params.get("expires_in");
          const tokenError = params.get("error");

          if (tokenError === "access_denied") {
            setError("permission_denied");
            setIsLoading(false);
            return;
          }

          if (!accessToken) {
            setIsLoading(false);
            return;
          }

          const expiresAt =
            Date.now() + (parseInt(expiresIn ?? "3600", 10) * 1000);

          // Fetch user info directly from Google
          fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
            headers: { Authorization: `Bearer ${accessToken}` },
          })
            .then((res) => {
              if (!res.ok) throw new Error("Failed to fetch user info");
              return res.json();
            })
            .then((info: { email: string; name: string; picture: string }) => {
              const authUser: AuthUser = {
                email: info.email,
                name: info.name,
                picture: info.picture,
                accessToken,
                expiresAt,
              };
              setUser(authUser);
              storeSession(authUser);
              setIsLoading(false);
            })
            .catch(() => {
              setError("network_error");
              setIsLoading(false);
            });
        }
      } catch {
        // Cross-origin access throws while popup is on Google's domain.
        // This is expected — just keep polling.
      }
    }, 300);

    pollTimerRef.current = pollTimer;

    // Safety timeout — stop polling after 5 minutes
    setTimeout(() => {
      clearInterval(pollTimer);
      if (pollTimerRef.current === pollTimer) {
        pollTimerRef.current = null;
      }
      setIsLoading(false);
    }, 300_000);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, error, isLoading, signIn, signOut, clearError }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* ─── Hook ───────────────────────────────────────────── */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
