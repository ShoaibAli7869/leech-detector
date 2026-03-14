"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import ConnectGmailButton from "@/components/ui/ConnectGmailButton";
import AuthErrorBanner from "@/components/ui/AuthErrorBanner";

export default function DashboardPage() {
  const { user, signOut } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
      <AuthErrorBanner />

      <div className="max-w-lg mx-auto text-center">
        {/* Icon */}
        <div className="w-20 h-20 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-4xl mx-auto mb-8">
          🧛
        </div>

        {user ? (
          <>
            {/* Authenticated state */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <img
                src={user.picture}
                alt=""
                className="w-10 h-10 rounded-full border-2 border-accent/30"
              />
              <div className="text-left">
                <p className="text-foreground font-medium text-sm">
                  {user.name}
                </p>
                <p className="text-muted-foreground text-xs">{user.email}</p>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold mb-4">
              Dashboard <span className="gradient-text">Coming Soon</span>
            </h1>

            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              Your Gmail is connected! This is where your subscription analysis
              will appear. We&apos;ll scan your emails to find every subscription
              you&apos;re paying for — right here in your browser.
            </p>

            {/* Feature preview */}
            <div className="glass-card rounded-2xl p-6 mb-8 text-left">
              <h3 className="text-sm font-semibold text-muted uppercase tracking-wider mb-4">
                Coming in this dashboard
              </h3>
              <ul className="space-y-3 text-muted-foreground text-sm">
                {[
                  "📊 Total monthly & yearly subscription costs",
                  "🔍 Complete list of detected subscriptions",
                  "⚠️ Forgotten subscriptions & trial expirations",
                  "🔗 One-click cancellation links",
                  "📈 Spending trends over time",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-center gap-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-accent hover:text-accent-hover transition-colors font-medium"
                id="dashboard-back-link"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
                Back to Home
              </Link>
              <span className="text-border">|</span>
              <button
                onClick={signOut}
                className="text-muted-foreground hover:text-foreground transition-colors text-sm cursor-pointer"
                id="sign-out-btn"
              >
                Sign Out
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Not authenticated state */}
            <h1 className="text-3xl sm:text-4xl font-bold mb-4">
              Connect Your <span className="gradient-text">Gmail</span>
            </h1>

            <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
              To see your subscription analysis, connect your Gmail account.
              Everything happens in your browser — your data never leaves your
              device.
            </p>

            <div className="mb-8">
              <ConnectGmailButton size="lg" id="dashboard-connect" />
            </div>

            <Link
              href="/"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm"
              id="dashboard-back-link"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Back to Home
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
