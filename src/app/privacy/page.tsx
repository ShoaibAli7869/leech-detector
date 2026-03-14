import Link from "next/link";
import { APP_NAME, API_SCOPES, GITHUB_URL, CONTACT_EMAIL } from "@/lib/constants";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Back link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm mb-8"
          id="privacy-back-link"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Home
        </Link>

        {/* Header */}
        <div className="mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">
            Privacy &amp; <span className="gradient-text">Data Handling</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            A transparent, technical explanation of how {APP_NAME} handles your
            data.
          </p>
        </div>

        {/* Content */}
        <div className="space-y-12">
          {/* How Data Flows */}
          <section>
            <h2 className="text-2xl font-semibold mb-4">How Data Flows</h2>
            <div className="glass-card rounded-2xl p-6 space-y-4 text-muted-foreground leading-relaxed">
              <p>
                When you use {APP_NAME}, the following happens:
              </p>
              <ol className="list-decimal list-inside space-y-3 ml-2">
                <li>
                  <strong className="text-foreground">You visit our website.</strong>{" "}
                  Our server sends the application&apos;s HTML, CSS, and JavaScript to
                  your browser. This is identical to how every website works.
                </li>
                <li>
                  <strong className="text-foreground">You click &quot;Connect Gmail.&quot;</strong>{" "}
                  Your browser opens Google&apos;s OAuth consent screen. You grant
                  read-only access to your Gmail. The OAuth token is stored in your
                  browser&apos;s memory — it is never sent to our server.
                </li>
                <li>
                  <strong className="text-foreground">The scan runs in your browser.</strong>{" "}
                  JavaScript code running in your browser makes API calls directly
                  to Google&apos;s Gmail API. The requests go from your browser to
                  Google&apos;s servers and back. Our servers are not involved.
                </li>
                <li>
                  <strong className="text-foreground">Results are displayed locally.</strong>{" "}
                  The subscription data extracted from your emails is processed and
                  displayed entirely within your browser. Nothing is transmitted
                  anywhere.
                </li>
                <li>
                  <strong className="text-foreground">You close the tab, data disappears.</strong>{" "}
                  Unless you choose to save locally, all data is discarded when you
                  close the browser tab. We use no cookies, no localStorage
                  persistence, and no tracking pixels.
                </li>
              </ol>
            </div>
          </section>

          {/* API Scopes */}
          <section>
            <h2 className="text-2xl font-semibold mb-4">
              API Scopes Requested
            </h2>
            <div className="space-y-4">
              {API_SCOPES.map((scope) => (
                <div
                  key={scope.scope}
                  className="glass-card rounded-2xl p-6"
                >
                  <div className="flex items-start gap-4">
                    <code className="text-accent text-sm bg-accent/10 px-3 py-1 rounded-lg font-mono whitespace-nowrap">
                      {scope.scope}
                    </code>
                    <p className="text-muted-foreground leading-relaxed">
                      {scope.reason}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* What We Don't Do */}
          <section>
            <h2 className="text-2xl font-semibold mb-4">
              What We <span className="gradient-text">Don&apos;t</span> Do
            </h2>
            <div className="glass-card rounded-2xl p-6">
              <ul className="space-y-3 text-muted-foreground">
                {[
                  "We don't store your emails or email content on any server",
                  "We don't use third-party analytics (no Google Analytics, no Mixpanel, no Segment)",
                  "We don't use tracking pixels or fingerprinting",
                  "We don't sell, share, or transmit your data to third parties",
                  "We don't use Plaid or connect to your bank account",
                  "We don't require account creation — there are no accounts",
                  "We don't set cookies (except what's technically required by OAuth)",
                  "We don't have a database with user data — there's nothing to breach",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="text-accent mt-0.5">✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Open Source */}
          <section>
            <h2 className="text-2xl font-semibold mb-4">Open Source</h2>
            <div className="glass-card rounded-2xl p-6 text-muted-foreground leading-relaxed">
              <p className="mb-4">
                {APP_NAME} is open source. You can audit every line of code to
                verify our privacy claims. We believe transparency is the only
                real proof of privacy.
              </p>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-accent hover:text-accent-hover transition-colors font-medium"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                View on GitHub
              </a>
            </div>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-2xl font-semibold mb-4">Contact</h2>
            <div className="glass-card rounded-2xl p-6 text-muted-foreground leading-relaxed">
              <p>
                Questions about our privacy practices? Reach out at{" "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-accent hover:text-accent-hover transition-colors"
                >
                  {CONTACT_EMAIL}
                </a>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
