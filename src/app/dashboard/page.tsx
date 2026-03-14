import Link from "next/link";

export default function DashboardPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg mx-auto text-center">
        {/* Icon */}
        <div className="w-20 h-20 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-4xl mx-auto mb-8">
          🧛
        </div>

        {/* Heading */}
        <h1 className="text-3xl sm:text-4xl font-bold mb-4">
          Dashboard <span className="gradient-text">Coming Soon</span>
        </h1>

        {/* Description */}
        <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
          This is where your subscription analysis will appear. Connect your
          Gmail, and we&apos;ll scan your emails to find every subscription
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

        {/* Back link */}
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
      </div>
    </div>
  );
}
