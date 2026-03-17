"use client";

import { ShieldAlert, WifiOff, X, AlertTriangle } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

/**
 * Renders an error banner for auth-related errors.
 * - permission_denied: explains why Gmail access is needed
 * - network_error: asks user to check internet connection
 */
export default function AuthErrorBanner() {
  const { error, clearError } = useAuth();

  if (!error) return null;

  const messages = {
    permission_denied: {
      title: "Gmail access is required",
      body: "Leech Detector needs read-only access to your Gmail to scan for subscription emails. We cannot modify or delete your emails — we only look at them. Your data stays in your browser and is never sent to our servers.",
      icon: ShieldAlert,
    },
    network_error: {
      title: "Unable to connect to Google",
      body: "Check your internet connection and try again. If the problem persists, Google's servers may be temporarily unavailable.",
      icon: WifiOff,
    },
  };

  const defaultMsg = {
    title: "Authentication Error",
    body: "An unexpected error occurred during authentication. Please try again.",
    icon: AlertTriangle,
  };

  const msg =
    error in messages ? messages[error as keyof typeof messages] : defaultMsg;

  const Icon = msg.icon;

  return (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4 animate-in fade-in slide-in-from-top-4 duration-300">
      <div className="bg-background/95 backdrop-blur-md rounded-xl p-4 border border-red-500/20 shadow-xl shadow-red-500/5 ring-1 ring-red-500/10 flex items-start gap-4">
        {/* Icon */}
        <div className="p-2 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 shrink-0">
          <Icon className="w-5 h-5" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 pt-0.5">
          <h4 className="text-foreground font-semibold text-sm mb-1.5 leading-none">
            {msg.title}
          </h4>
          <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">
            {msg.body}
          </p>
        </div>

        {/* Dismiss */}
        <button
          onClick={clearError}
          className="text-muted-foreground hover:text-foreground hover:bg-muted p-1.5 rounded-lg transition-colors shrink-0 -mr-1 -mt-1"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
