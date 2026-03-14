import Button from "@/components/ui/Button";

export default function CTA() {
  return (
    <section id="cta" className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 relative">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-accent/5 rounded-full blur-[150px]" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto text-center reveal">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6">
          Ready to find out how much you&apos;re{" "}
          <span className="gradient-text">really spending?</span>
        </h2>

        <p className="text-muted-foreground text-lg mb-10 max-w-xl mx-auto">
          Connect your Gmail and get a complete picture of every subscription
          you&apos;re paying for in under 60 seconds.
        </p>

        <div className="mb-6">
          <Button href="/dashboard" size="lg" id="cta-button">
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M20.283 10.356h-8.327v3.451h4.792c-.446 2.193-2.313 3.453-4.792 3.453a5.27 5.27 0 0 1-5.279-5.28 5.27 5.27 0 0 1 5.279-5.279c1.259 0 2.397.447 3.29 1.178l2.6-2.599c-1.584-1.381-3.615-2.233-5.89-2.233a8.908 8.908 0 0 0-8.934 8.934 8.907 8.907 0 0 0 8.934 8.934c4.467 0 8.529-3.249 8.529-8.934 0-.528-.081-1.097-.202-1.625z" />
            </svg>
            Connect Gmail &amp; Scan Free
          </Button>
        </div>

        <p className="text-muted text-sm">
          Free forever for the core features. No credit card. No subscription.
          <br />
          <span className="text-muted-foreground italic">
            (We appreciate the irony.)
          </span>
        </p>
      </div>
    </section>
  );
}
