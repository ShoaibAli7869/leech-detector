"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Lock,
  Mail,
  Search,
  ShieldCheck,
  XCircle,
} from "lucide-react";

interface OnboardingFlowProps {
  onComplete: () => void;
  onConnectGmail: () => void;
  isAuthenticated: boolean;
}

type StepId = 1 | 2 | 3 | 4;

const STORAGE_KEY = "leech-onboarding-complete";

const progressLabels: Record<StepId, string> = {
  1: "Welcome",
  2: "How it works",
  3: "Privacy",
  4: "Connect",
};

function setCompleteFlag() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, "true");
  } catch {
    /* ignore */
  }
}

export default function OnboardingFlow({
  onComplete,
  onConnectGmail,
  isAuthenticated,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<StepId>(1);
  const [direction, setDirection] = useState<"forward" | "back">("forward");

  // If already authed, we still keep 4 steps but show the "ready" variant on step 4.
  const maxStep: StepId = 4;

  const goNext = useCallback(() => {
    setDirection("forward");
    setStep((s) => {
      const next = (s + 1) as StepId;
      if (next > maxStep) {
        setCompleteFlag();
        onComplete();
        return s;
      }
      return next;
    });
  }, [onComplete]);

  const goBack = useCallback(() => {
    setDirection("back");
    setStep((s) => (s > 1 ? ((s - 1) as StepId) : s));
  }, []);

  const skip = useCallback(() => {
    setCompleteFlag();
    onComplete();
  }, [onComplete]);

  // Helper to mark completion when user hits primary CTA on last step
  const finish = useCallback(() => {
    setCompleteFlag();
    onComplete();
  }, [onComplete]);

  const transitionClass =
    direction === "forward" ? "animate-slide-left" : "animate-slide-right";

  useEffect(() => {
    // Ensure CSS animations exist; fallback if not using custom keyframes
    const styleId = "__onboarding-slide-style";
    if (document.getElementById(styleId)) return;
    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = `
      @keyframes slide-left { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: translateX(0); } }
      @keyframes slide-right { from { opacity: 0; transform: translateX(-16px); } to { opacity: 1; transform: translateX(0); } }
      .animate-slide-left { animation: slide-left 0.25s ease; }
      .animate-slide-right { animation: slide-right 0.25s ease; }
    `;
    document.head.appendChild(style);
  }, []);

  const StepContent = useMemo(() => {
    switch (step) {
      case 1:
        return (
          <>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400">
              <Search className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-100">
              Welcome to Leech Detector
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              We help you find every subscription you&apos;re paying for —
              including ones you forgot about. Here&apos;s how it works in 60
              seconds.
            </p>
            <div className="flex w-full items-center justify-between pt-6">
              <button
                onClick={goNext}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500"
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={skip}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Skip setup
              </button>
            </div>
          </>
        );
      case 2:
        return (
          <>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400">
              <Mail className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-100">
              We Scan Your Email Receipts
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              We look for billing confirmations, invoices, and subscription
              receipts in your inbox.
            </p>
            <ul className="mt-4 space-y-3 text-sm text-slate-200">
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 text-emerald-400" />
                <span>
                  Read-only access — we can&apos;t modify or delete anything
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 text-emerald-400" />
                <span>Only searches for billing-related emails</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 text-emerald-400" />
                <span>Skips personal conversations entirely</span>
              </li>
            </ul>
            <div className="flex w-full items-center justify-between pt-6">
              <button
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <div className="flex items-center gap-3">
                <button
                  onClick={skip}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Skip setup
                </button>
                <button
                  onClick={goNext}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        );
      case 3:
        return (
          <>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-100">
              Your Data Never Leaves Your Browser
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              This is NOT like other financial apps.
            </p>
            <ul className="mt-4 space-y-3 text-sm text-slate-200">
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 text-rose-400" />
                <span>We DON&apos;T access your bank account</span>
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 text-rose-400" />
                <span>We DON&apos;T store your emails on our servers</span>
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 text-rose-400" />
                <span>We DON&apos;T sell or share any data</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 text-emerald-400" />
                <span>Everything runs in YOUR browser</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 text-emerald-400" />
                <span>Data stored in YOUR browser&apos;s local DB</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-4 w-4 text-emerald-400" />
                <span>You can delete everything with one click</span>
              </li>
            </ul>
            <div className="pt-4 text-xs">
              <Link
                href="/privacy"
                className="inline-flex items-center gap-1 text-blue-300 hover:text-blue-200"
              >
                See how this works technically{" "}
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex w-full items-center justify-between pt-6">
              <button
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <div className="flex items-center gap-3">
                <button
                  onClick={skip}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Skip setup
                </button>
                <button
                  onClick={goNext}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        );
      case 4:
      default:
        if (isAuthenticated) {
          return (
            <>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-100">
                Gmail Connected
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Ready to scan your last 12 months of email for subscription
                receipts.
              </p>
              <div className="flex w-full items-center justify-between pt-6">
                <button
                  onClick={goBack}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" /> Back
                </button>
                <button
                  onClick={finish}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-500"
                >
                  Start Scanning <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </>
          );
        }
        return (
          <>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-400">
              <Mail className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-slate-100">
              Connect Your Gmail
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Click below to securely connect via Google. We only request
              read-only access.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                onClick={onConnectGmail}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500"
              >
                <Mail className="h-4 w-4" /> Connect Gmail
              </button>
              <div className="text-xs text-slate-400">
                Or skip and add subscriptions manually:{" "}
                <button
                  onClick={finish}
                  className="inline-flex items-center gap-1 text-blue-300 hover:text-blue-200"
                >
                  Skip — I&apos;ll add manually{" "}
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
            <div className="flex w-full items-center justify-between pt-6">
              <button
                onClick={goBack}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            </div>
          </>
        );
    }
  }, [step, isAuthenticated, goNext, skip, finish, onConnectGmail, goBack]);

  return (
    <div className="w-full">
      {/* Progress dots */}
      <div className="mb-4 flex items-center justify-center gap-3 text-xs text-slate-400">
        {Object.keys(progressLabels).map((s) => {
          const num = Number(s) as StepId;
          const active = num === step;
          return (
            <div key={s} className="flex items-center gap-1">
              <div
                className={`h-2.5 w-2.5 rounded-full transition ${
                  active ? "bg-indigo-400" : "bg-slate-700"
                }`}
              />
              <span className={active ? "text-slate-100 font-semibold" : ""}>
                {progressLabels[num]}
              </span>
            </div>
          );
        })}
      </div>

      {/* Step card */}
      <div
        className={`mx-auto max-w-lg rounded-2xl border border-slate-800 bg-slate-950/80 p-6 shadow-xl ${transitionClass}`}
      >
        {StepContent}
      </div>
    </div>
  );
}
