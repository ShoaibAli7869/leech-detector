"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import { TRUST_BADGES } from "@/lib/constants";

export default function Hero() {
  const [moneyLost, setMoneyLost] = useState(0);

  useEffect(() => {
    const targetAmount = 2847;
    const duration = 3000;
    const steps = 60;
    const increment = targetAmount / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(current + increment + Math.random() * 10, targetAmount);
      setMoneyLost(Math.round(current));
      if (step >= steps) {
        setMoneyLost(targetAmount);
        clearInterval(timer);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Background radial glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-accent-orange/3 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        {/* Money lost counter */}
        <div className="mb-8 reveal visible">
          <p className="text-muted text-sm uppercase tracking-widest mb-2">
            Average person loses annually on forgotten subscriptions
          </p>
          <div className="money-counter text-6xl sm:text-7xl md:text-8xl font-bold gradient-text">
            ${moneyLost.toLocaleString()}
          </div>
        </div>

        {/* Headline */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 reveal visible">
          Stop Bleeding Money on{" "}
          <span className="gradient-text">Forgotten Subscriptions</span>
        </h1>

        {/* Subheadline */}
        <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed reveal visible">
          Leech Detector scans your email to find every subscription you&apos;re
          paying for — active, forgotten, and about to charge.{" "}
          <span className="text-foreground font-medium">
            Everything stays on your device. Nothing leaves your browser.
          </span>
        </p>

        {/* CTA Button */}
        <div className="mb-12 reveal visible">
          <Button href="/dashboard" size="lg" id="hero-cta">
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

        {/* Trust Badges */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 reveal visible">
          {TRUST_BADGES.map((badge) => (
            <div
              key={badge.label}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-border text-sm text-muted-foreground"
            >
              <span className="text-lg">{badge.icon}</span>
              <span>{badge.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted animate-bounce">
        <span className="text-xs tracking-widest uppercase">Scroll</span>
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>
  );
}
