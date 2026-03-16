"use client";

import { useEffect } from "react";
import Link from "next/link";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import PrivacyPledge from "@/components/landing/PrivacyPledge";
import CTA from "@/components/landing/CTA";
import AuthErrorBanner from "@/components/ui/AuthErrorBanner";

export default function Home() {
  // Scroll-reveal via Intersection Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );

    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* ── Auth Error Banner ──────────────────────── */}
      <AuthErrorBanner />

      {/* ── Main Content ──────────────────────────── */}
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <PrivacyPledge />

        {/* ── Resources ────────────────────────────── */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 reveal">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground text-center mb-8">
              Free Resources
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link href="/guides"
                className="glass-card rounded-2xl p-6 hover:bg-white/[0.04] transition-all group">
                <span className="text-3xl mb-3 block">📖</span>
                <h3 className="text-foreground font-bold text-lg mb-2 group-hover:text-accent transition-colors">
                  Cancellation Guides
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Step-by-step instructions for 30+ services. We expose every dark pattern they use&nbsp;to&nbsp;trap&nbsp;you.
                </p>
              </Link>
              <Link href="/wall-of-shame"
                className="glass-card rounded-2xl p-6 hover:bg-white/[0.04] transition-all group">
                <span className="text-3xl mb-3 block">🏴</span>
                <h3 className="text-foreground font-bold text-lg mb-2 group-hover:text-accent transition-colors">
                  Wall of Shame
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Which companies make it hardest to cancel? Ranked by difficulty, dark patterns, and shady&nbsp;tactics.
                </p>
              </Link>
            </div>
          </div>
        </section>

        <CTA />
      </main>

      {/* ── Footer ────────────────────────────────── */}
      <footer className="border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <span className="text-lg">🧛</span>
            <span>© {new Date().getFullYear()} Leech Detector. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/guides" className="hover:text-foreground transition-colors">
              Guides
            </Link>
            <Link href="/wall-of-shame" className="hover:text-foreground transition-colors">
              Wall of Shame
            </Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <a
              href="https://github.com/leech-detector/leech-detector"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
