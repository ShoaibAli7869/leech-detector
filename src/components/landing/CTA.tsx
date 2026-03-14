"use client";

import ConnectGmailButton from "@/components/ui/ConnectGmailButton";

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
          <ConnectGmailButton size="lg" id="cta-button" />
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
