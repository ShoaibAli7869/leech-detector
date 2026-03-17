"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  LogOut,
  Trash2,
  Palette,
  Bell,
  Database,
  BookOpen,
  Github,
  Shield,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { clearAllEmails, clearAllTrials } from "@/lib/email-db";
import { COPY } from "@/lib/copy";

export default function SettingsClient() {
  const { signOut } = useAuth();
  const [clearing, setClearing] = useState(false);

  const handleClearData = useCallback(async () => {
    if (!confirm(COPY.clearData.warning)) return;
    setClearing(true);
    try {
      // Clear IndexedDB
      await clearAllEmails();
      await clearAllTrials();

      // Clear LocalStorage
      if (typeof window !== "undefined") {
        window.localStorage.clear();
        window.sessionStorage.clear();
      }

      alert(COPY.settings.cleared);
      window.location.reload();
    } catch (error) {
      console.error("Failed to clear data", error);
      alert("Failed to clear some data. Please try again.");
    } finally {
      setClearing(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group"
            aria-label="Back to Home"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            Back to Home
          </Link>
        </div>

        <header className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3 tracking-tight">
            Settings
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl">
            Control local preferences for Leech Detector. These settings live in
            your browser and do not leave your device.
          </p>
        </header>

        <section className="space-y-6">
          {/* Appearance & Preferences */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                <Palette className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                Preferences
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6 ml-11">
              Customize how data is displayed. These are saved locally.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 ml-1">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  Display currency
                </label>
                <div className="relative">
                  <select
                    aria-label="Display currency"
                    className="w-full rounded-lg border border-border bg-muted/50 px-3 py-2.5 text-sm appearance-none cursor-not-allowed opacity-70"
                    defaultValue="USD"
                    disabled
                  >
                    <option value="USD">USD — US Dollar</option>
                    <option value="EUR">EUR — Euro</option>
                    <option value="GBP">GBP — British Pound</option>
                  </select>
                </div>
                <p className="text-xs text-muted-foreground">
                  (Demo control — illustrative)
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  Date format
                </label>
                <div className="relative">
                  <select
                    aria-label="Date format"
                    className="w-full rounded-lg border border-border bg-muted/50 px-3 py-2.5 text-sm appearance-none cursor-not-allowed opacity-70"
                    defaultValue="MM/DD/YYYY"
                    disabled
                  >
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
                <p className="text-xs text-muted-foreground">
                  Only affects UI display.
                </p>
              </div>
            </div>
          </div>

          {/* Scanning & Alerts */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-orange-500/10 text-orange-500">
                <Bell className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                Scanning & Alerts
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6 ml-11">
              Configure scan frequency and trial notifications.
            </p>

            <div className="space-y-4 ml-1">
              <div className="flex items-center justify-between gap-4 p-3 rounded-lg border border-border/50 bg-muted/20">
                <div>
                  <div className="text-sm font-medium text-foreground">
                    Scan period
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    How much email history to scan.
                  </div>
                </div>
                <select
                  aria-label="Scan period"
                  className="rounded-md border border-border bg-background px-3 py-1.5 text-sm shadow-sm cursor-not-allowed opacity-70"
                  defaultValue="12m"
                  disabled
                >
                  <option value="6m">6 months</option>
                  <option value="12m">12 months</option>
                  <option value="24m">24 months</option>
                  <option value="all">All</option>
                </select>
              </div>

              <div className="flex items-center justify-between gap-4 p-3 rounded-lg border border-border/50 bg-muted/20">
                <div>
                  <div className="text-sm font-medium text-foreground">
                    Trial alerts
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Notify me before trials convert.
                  </div>
                </div>
                <button
                  className="px-3 py-1.5 rounded-md bg-green-500/10 text-green-600 text-xs font-semibold border border-green-500/20 cursor-not-allowed"
                  disabled
                >
                  Enabled
                </button>
              </div>
            </div>
          </div>

          {/* Privacy & Data */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
                <Database className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                Privacy & Data
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mb-6 ml-11">
              Everything here is local to your browser. Use these controls to
              wipe data or disconnect.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center ml-1">
              <button
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-3 text-sm font-medium hover:bg-muted/50 hover:text-foreground transition-all shadow-sm"
                onClick={signOut}
              >
                <LogOut className="h-4 w-4" />
                Disconnect Gmail
              </button>

              <button
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-3 text-sm font-medium text-white hover:bg-red-700 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleClearData}
                disabled={clearing}
              >
                {clearing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                {clearing ? "Clearing..." : "Clear All Local Data"}
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2 p-3 rounded-lg bg-accent/5 text-xs text-muted-foreground ml-1">
              <Shield className="h-4 w-4 text-accent shrink-0 mt-0.5" />
              <p>
                Clearing data removes stored emails, subscriptions, trials, and
                settings from this browser only. It does not affect your Google
                Account.
              </p>
            </div>
          </div>

          {/* Helpful links */}
          <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500">
                <BookOpen className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-foreground">
                Resources
              </h2>
            </div>
            <ul className="space-y-3 ml-1">
              <li>
                <Link
                  href="/privacy"
                  className="flex items-center gap-2 text-sm text-foreground/80 hover:text-accent transition-colors group"
                >
                  <div className="h-1.5 w-1.5 rounded-full bg-border group-hover:bg-accent transition-colors" />
                  Read Privacy Policy
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/leech-detector/leech-detector"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-foreground/80 hover:text-accent transition-colors group"
                >
                  <Github className="h-4 w-4 text-muted-foreground group-hover:text-accent transition-colors" />
                  View source on GitHub
                </a>
              </li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
