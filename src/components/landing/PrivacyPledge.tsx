import Link from "next/link";

export default function PrivacyPledge() {
  return (
    <section
      id="privacy"
      className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-5xl mx-auto">
        <div className="glass-card rounded-3xl p-8 sm:p-12 md:p-16 reveal">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-medium mb-6">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Privacy Pledge
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6">
              Your email data{" "}
              <span className="gradient-text">never touches our servers</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-3xl mx-auto leading-relaxed">
              Leech Detector works differently from other financial apps. We don&apos;t use
              Plaid. We don&apos;t access your bank account. We don&apos;t store your data in the
              cloud. When you connect Gmail, the API calls go directly from your
              browser to Google and back.
            </p>
          </div>

          {/* Analogy */}
          <div className="bg-white/5 rounded-2xl p-6 sm:p-8 mb-12 border border-border">
            <p className="text-muted-foreground text-base sm:text-lg leading-relaxed text-center">
              Our server only delivers the app&apos;s code — like downloading a calculator
              app.{" "}
              <span className="text-foreground font-medium">
                The calculator runs on your phone, not on the company&apos;s server.
              </span>{" "}
              Same principle.
            </p>
          </div>

          {/* Data Flow Diagram */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6 mb-12">
            {/* Your Browser */}
            <div className="flex flex-col items-center gap-2 px-6 py-4 rounded-xl bg-green-500/10 border border-green-500/20 min-w-[160px]">
              <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="text-green-400 font-medium text-sm">Your Browser</span>
            </div>

            {/* Arrow - bidirectional */}
            <div className="flex flex-col md:flex-row items-center gap-1">
              <div className="w-1 h-8 md:w-16 md:h-1 bg-gradient-to-b md:bg-gradient-to-r from-green-500/60 to-green-500/60 rounded" />
              <span className="text-green-400 text-xs font-mono">↔</span>
              <div className="w-1 h-8 md:w-16 md:h-1 bg-gradient-to-b md:bg-gradient-to-r from-green-500/60 to-green-500/60 rounded" />
            </div>

            {/* Gmail API */}
            <div className="flex flex-col items-center gap-2 px-6 py-4 rounded-xl bg-green-500/10 border border-green-500/20 min-w-[160px]">
              <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="text-green-400 font-medium text-sm">Google Gmail API</span>
            </div>

            {/* The big X separator */}
            <div className="flex items-center justify-center my-4 md:my-0 md:mx-8">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-accent/10 border-2 border-accent/30 flex items-center justify-center">
                  <span className="diagram-x text-3xl font-bold">✕</span>
                </div>
              </div>
            </div>

            {/* Our Servers */}
            <div className="flex flex-col items-center gap-2 px-6 py-4 rounded-xl bg-accent/5 border border-accent/20 min-w-[160px] opacity-50">
              <svg className="w-8 h-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2" />
              </svg>
              <span className="text-accent font-medium text-sm line-through">Our Servers</span>
            </div>
          </div>

          {/* CTA to privacy page */}
          <div className="text-center">
            <Link
              href="/privacy"
              className="inline-flex items-center gap-2 text-accent hover:text-accent-hover transition-colors font-medium"
              id="privacy-page-link"
            >
              Read our full privacy explanation
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
