"use client";

import { useEffect } from "react";
import Link from "next/link";
import Hero from "@/components/landing/Hero";
import Features from "@/components/landing/Features";
import HowItWorks from "@/components/landing/HowItWorks";
import PrivacyPledge from "@/components/landing/PrivacyPledge";
import CTA from "@/components/landing/CTA";
import AuthErrorBanner from "@/components/ui/AuthErrorBanner";
import { Skiper16 } from "@/components/ui/cardStack";
import { Skiper31 } from "@/components/ui/TextScrollAnimation";
import {
  ShadcnCard,
  ShadcnCardHeader,
  ShadcnCardTitle,
  ShadcnCardDescription,
  ShadcnCardContent,
  ShadcnCardFooter,
} from "@/components/ui/ShadcnCard";
import { Badge as ShadcnBadge } from "@/components/ui/badge";
import { ShadcnSeparator } from "@/components/ui/ShadcnSeparator";
import { COPY } from "@/lib/copy";
import {
  ArrowRight,
  CheckCircle,
  Sparkles,
  Shield,
  Zap,
  BarChart3,
  Users,
  Clock,
  BadgeCheck,
  TrendingUp,
  ShieldCheck,
  Lock,
  EyeOff,
  Zap as ZapIcon,
  Star,
  Award,
  Trophy,
  Crown,
} from "lucide-react";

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
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" },
    );

    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* ── Auth Error Banner ──────────────────────── */}
      <AuthErrorBanner />

      {/* ── Main Content ──────────────────────────── */}
      <main className="overflow-hidden">
        <Hero />

        {/* Premium Stats Section with Shadcn Cards */}
        <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-background to-slate-50/30 dark:to-slate-900/10">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
                <ShadcnBadge variant="premium" className="px-4 py-2">
                  <Crown className="h-3 w-3 mr-1" />
                  Premium Analytics
                </ShadcnBadge>
                <ShadcnBadge variant="secondary" className="px-4 py-2">
                  <Award className="h-3 w-3 mr-1" />
                  Industry Leader
                </ShadcnBadge>
                <ShadcnBadge variant="outline" className="px-4 py-2">
                  <Star className="h-3 w-3 mr-1" />
                  Top Rated
                </ShadcnBadge>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 text-foreground">
                Proven <span className="gradient-text">Performance</span>
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
                See how thousands of users are taking control of their
                subscriptions.
              </p>
              <ShadcnSeparator className="mt-8 max-w-md mx-auto bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <ShadcnCard className="text-center p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-accent/20">
                <ShadcnCardHeader className="p-0">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/20 flex items-center justify-center mx-auto mb-6">
                    <BarChart3 className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <ShadcnCardTitle className="text-4xl font-bold mb-2">
                    $2,847
                  </ShadcnCardTitle>
                  <ShadcnCardDescription>
                    Average annual savings per user
                  </ShadcnCardDescription>
                </ShadcnCardHeader>
                <ShadcnCardContent className="p-0 pt-4">
                  <p className="text-sm text-muted-foreground">
                    Based on 10,000+ analyzed subscriptions
                  </p>
                </ShadcnCardContent>
              </ShadcnCard>

              <ShadcnCard className="text-center p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-blue-200/20 dark:border-blue-700/20">
                <ShadcnCardHeader className="p-0">
                  <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mx-auto mb-6">
                    <Users className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <ShadcnCardTitle className="text-4xl font-bold mb-2">
                    10,000+
                  </ShadcnCardTitle>
                  <ShadcnCardDescription>
                    Subscriptions discovered
                  </ShadcnCardDescription>
                </ShadcnCardHeader>
                <ShadcnCardContent className="p-0 pt-4">
                  <p className="text-sm text-muted-foreground">
                    Hidden charges found and eliminated
                  </p>
                </ShadcnCardContent>
              </ShadcnCard>

              <ShadcnCard className="text-center p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-purple-200/20 dark:border-purple-700/20">
                <ShadcnCardHeader className="p-0">
                  <div className="w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center mx-auto mb-6">
                    <TrendingUp className="h-8 w-8 text-purple-600 dark:text-purple-400" />
                  </div>
                  <ShadcnCardTitle className="text-4xl font-bold mb-2">
                    94%
                  </ShadcnCardTitle>
                  <ShadcnCardDescription>
                    Faster cancellation
                  </ShadcnCardDescription>
                </ShadcnCardHeader>
                <ShadcnCardContent className="p-0 pt-4">
                  <p className="text-sm text-muted-foreground">
                    Compared to manual cancellation
                  </p>
                </ShadcnCardContent>
              </ShadcnCard>

              <ShadcnCard className="text-center p-8 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border-amber-200/20 dark:border-amber-700/20">
                <ShadcnCardHeader className="p-0">
                  <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center mx-auto mb-6">
                    <ShieldCheck className="h-8 w-8 text-amber-600 dark:text-amber-400" />
                  </div>
                  <ShadcnCardTitle className="text-4xl font-bold mb-2">
                    100%
                  </ShadcnCardTitle>
                  <ShadcnCardDescription>
                    Privacy guaranteed
                  </ShadcnCardDescription>
                </ShadcnCardHeader>
                <ShadcnCardContent className="p-0 pt-4">
                  <p className="text-sm text-muted-foreground">
                    Zero data leaves your device
                  </p>
                </ShadcnCardContent>
              </ShadcnCard>
            </div>
          </div>
        </section>

        {/* Premium Trust Badges Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-accent/5 via-background to-accent/5">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <ShadcnBadge variant="premium" className="px-4 py-2 mb-4">
                <Trophy className="h-3 w-3 mr-1" />
                Award-Winning Privacy
              </ShadcnBadge>
              <h3 className="text-2xl font-bold text-foreground mb-4">
                Why Users Trust Us
              </h3>
              <ShadcnSeparator className="max-w-xs mx-auto" />
            </div>

            <ShadcnCard className="p-12 border-accent/10 bg-gradient-to-br from-white/50 to-white/30 dark:from-slate-900/30 dark:to-slate-800/20 backdrop-blur-sm shadow-2xl">
              <ShadcnCardHeader className="text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 mb-6">
                  <Sparkles className="h-4 w-4 text-accent" />
                  <span className="text-sm font-medium text-accent">
                    Industry-Leading Privacy
                  </span>
                </div>
                <ShadcnCardTitle className="text-3xl md:text-4xl font-bold mb-6">
                  &ldquo;{COPY.footer.tagline}&rdquo;
                </ShadcnCardTitle>
                <ShadcnCardDescription className="text-lg">
                  Your financial data stays where it belongs — on your device.
                </ShadcnCardDescription>
              </ShadcnCardHeader>

              <ShadcnCardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
                  <div className="text-center p-6 rounded-xl bg-white/50 dark:bg-slate-800/30 border border-slate-200/50 dark:border-slate-700/30">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/20 flex items-center justify-center mx-auto mb-4">
                      <Lock className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <h4 className="font-bold text-foreground mb-2">
                      End-to-End Encryption
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      All processing happens locally on your device
                    </p>
                  </div>

                  <div className="text-center p-6 rounded-xl bg-white/50 dark:bg-slate-800/30 border border-slate-200/50 dark:border-slate-700/30">
                    <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center mx-auto mb-4">
                      <EyeOff className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h4 className="font-bold text-foreground mb-2">
                      No Data Collection
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      We never see or store your personal information
                    </p>
                  </div>

                  <div className="text-center p-6 rounded-xl bg-white/50 dark:bg-slate-800/30 border border-slate-200/50 dark:border-slate-700/30">
                    <div className="w-12 h-12 rounded-full bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center mx-auto mb-4">
                      <Shield className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h4 className="font-bold text-foreground mb-2">
                      Read-Only Access
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      We can only read emails, never modify or delete
                    </p>
                  </div>
                </div>

                <div className="mt-12 flex flex-wrap items-center justify-center gap-6">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <CheckCircle className="h-5 w-5 text-emerald-500" />
                    <span>No credit card required</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <CheckCircle className="h-5 w-5 text-emerald-500" />
                    <span>100% free forever</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <CheckCircle className="h-5 w-5 text-emerald-500" />
                    <span>Open source & transparent</span>
                  </div>
                </div>
              </ShadcnCardContent>

              <ShadcnCardFooter className="flex-col items-center pt-8 border-t border-slate-200/30 dark:border-slate-700/30">
                <div className="flex items-center gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground">
                      4.9/5
                    </div>
                    <div className="text-xs text-muted-foreground">
                      User Rating
                    </div>
                  </div>
                  <ShadcnSeparator orientation="vertical" className="h-8" />
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground">
                      99.9%
                    </div>
                    <div className="text-xs text-muted-foreground">Uptime</div>
                  </div>
                  <ShadcnSeparator orientation="vertical" className="h-8" />
                  <div className="text-center">
                    <div className="text-2xl font-bold text-foreground">
                      24/7
                    </div>
                    <div className="text-xs text-muted-foreground">Support</div>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  Join 10,000+ satisfied users who have taken control of their
                  subscriptions
                </p>
              </ShadcnCardFooter>
            </ShadcnCard>
          </div>
        </section>

        <Features />
        <HowItWorks />
        <PrivacyPledge />

        <CTA />
      </main>
    </>
  );
}
