"use client";

import { useEffect } from "react";
import Link from "next/link";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import PrivacyPledge from "@/components/landing/PrivacyPledge";
import CTA from "@/components/landing/CTA";
import AuthErrorBanner from "@/components/ui/AuthErrorBanner";
import { NAV_LINKS, APP_NAME } from "@/lib/constants";
import { useAuth } from "@/lib/auth-context";

export default function Home() {
  const { user, signIn, isLoading } = useAuth();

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

      {/* ── Navigation ────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-background/60 backdrop-blur-xl border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 text-foreground font-bold text-lg"
            id="nav-logo"
          >
            <span className="text-2xl">🧛</span>
            <span className="hidden sm:inline">{APP_NAME}</span>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-muted-foreground hover:text-foreground transition-colors text-sm font-medium"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* CTA / User */}
          {user ? (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-accent to-accent-orange text-white text-sm font-semibold btn-glow transition-all"
              id="nav-cta"
            >
              <img
                src={user.picture}
                alt=""
                className="w-5 h-5 rounded-full"
              />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          ) : (
            <button
              onClick={signIn}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-accent to-accent-orange text-white text-sm font-semibold btn-glow transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              id="nav-cta"
            >
              <span className="hidden sm:inline">Get Started</span>
              <span className="sm:hidden">Start</span>
            </button>
          )}
        </div>
      </nav>

      {/* ── Main Content ──────────────────────────── */}
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <PrivacyPledge />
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
            <a
              href="mailto:hello@leechdetector.app"
              className="hover:text-foreground transition-colors"
            >
              Contact
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
