"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

// Custom Google Icon SVG (Lucide doesn't have brand icons generally)
const GoogleIcon = () => (
  <svg
    className="w-5 h-5"
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M20.283 10.356h-8.327v3.451h4.792c-.446 2.193-2.313 3.453-4.792 3.453a5.27 5.27 0 0 1-5.279-5.28 5.27 5.27 0 0 1 5.279-5.279c1.259 0 2.397.447 3.29 1.178l2.6-2.599c-1.584-1.381-3.615-2.233-5.89-2.233a8.908 8.908 0 0 0-8.934 8.934 8.907 8.907 0 0 0 8.934 8.934c4.467 0 8.529-3.249 8.529-8.934 0-.528-.081-1.097-.202-1.625z"
      fill="currentColor"
    />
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

  const baseClasses =
    "inline-flex items-center justify-center gap-2 transition-all duration-300 font-semibold rounded-xl shadow-lg hover:shadow-xl active:scale-[0.98]";

  const sizeClasses =
    size === "lg" ? "px-8 py-4 text-lg" : "px-6 py-3 text-base";

  const colorClasses =
    "bg-gradient-to-r from-orange-500 to-red-600 text-white hover:brightness-110 border border-white/10";

  // If already signed in, link to dashboard
  if (user) {
    return (
      <Link
        href="/dashboard"
        id={id}
        className={`${baseClasses} ${sizeClasses} ${colorClasses} ${className}`}
      >
        <GoogleIcon />
        Go to Dashboard
      </Link>
    );
  }

  return (
    <button
      onClick={signIn}
      disabled={isLoading}
      id={id}
      className={`${baseClasses} ${sizeClasses} ${colorClasses} disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:brightness-100 disabled:active:scale-100 ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" />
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
