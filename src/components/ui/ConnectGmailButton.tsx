"use client";

import { useAuth } from "@/lib/auth-context";

const GoogleIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M20.283 10.356h-8.327v3.451h4.792c-.446 2.193-2.313 3.453-4.792 3.453a5.27 5.27 0 0 1-5.279-5.28 5.27 5.27 0 0 1 5.279-5.279c1.259 0 2.397.447 3.29 1.178l2.6-2.599c-1.584-1.381-3.615-2.233-5.89-2.233a8.908 8.908 0 0 0-8.934 8.934 8.907 8.907 0 0 0 8.934 8.934c4.467 0 8.529-3.249 8.529-8.934 0-.528-.081-1.097-.202-1.625z" />
  </svg>
);

interface ConnectGmailButtonProps {
  size?: "md" | "lg";
  id?: string;
  className?: string;
}

/**
 * A "Connect Gmail & Scan Free" button that triggers Google OAuth sign-in.
 * If already authenticated, redirects to /dashboard.
 */
export default function ConnectGmailButton({
  size = "lg",
  id,
  className = "",
}: ConnectGmailButtonProps) {
  const { user, isLoading, signIn } = useAuth();

  const sizeClasses =
    size === "lg" ? "px-8 py-4 text-lg rounded-xl" : "px-6 py-3 text-base rounded-xl";

  // If already signed in, link to dashboard
  if (user) {
    return (
      <a
        href="/dashboard"
        id={id}
        className={`inline-flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer bg-gradient-to-r from-accent to-accent-orange text-white btn-glow font-semibold ${sizeClasses} ${className}`}
      >
        <GoogleIcon />
        Go to Dashboard
      </a>
    );
  }

  return (
    <button
      onClick={signIn}
      disabled={isLoading}
      id={id}
      className={`inline-flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer bg-gradient-to-r from-accent to-accent-orange text-white btn-glow font-semibold disabled:opacity-60 disabled:cursor-not-allowed ${sizeClasses} ${className}`}
    >
      {isLoading ? (
        <>
          <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Connecting...
        </>
      ) : (
        <>
          <GoogleIcon />
          Connect Gmail &amp; Scan Free
        </>
      )}
    </button>
  );
}
