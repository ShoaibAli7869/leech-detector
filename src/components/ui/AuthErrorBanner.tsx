"use client";

import { useAuth } from "@/lib/auth-context";

/**
 * Renders an error banner for auth-related errors.
 * - permission_denied: explains why Gmail access is needed
 * - network_error: asks user to check internet connection
 */
export default function AuthErrorBanner() {
  const { error, clearError } = useAuth();

  if (!error) return null;

  const messages: Record<string, { title: string; body: string }> = {
    permission_denied: {
      title: "Gmail access is required",
      body: "Leech Detector needs read-only access to your Gmail to scan for subscription emails. We cannot modify or delete your emails — we only look at them. Your data stays in your browser and is never sent to our servers.",
    },
    network_error: {
      title: "Unable to connect to Google",
      body: "Check your internet connection and try again. If the problem persists, Google's servers may be temporarily unavailable.",
    },
  };

  const msg = messages[error];
  if (!msg) return null;

  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4 animate-in">
      <div className="glass-card rounded-2xl p-5 border border-accent/30 shadow-2xl shadow-accent/10">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-xl shrink-0 mt-0.5">
            {error === "permission_denied" ? "🔒" : "🌐"}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <h4 className="text-foreground font-semibold text-sm mb-1">
              {msg.title}
            </h4>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {msg.body}
            </p>
          </div>

          {/* Dismiss */}
          <button
            onClick={clearError}
            className="text-muted-foreground hover:text-foreground transition-colors p-1 shrink-0 cursor-pointer"
            aria-label="Dismiss"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
