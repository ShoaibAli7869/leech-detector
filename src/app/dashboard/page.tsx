"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LogOut,
  Settings,
  Plus,
  RefreshCw,
  Trash2,
  Ghost,
  Loader2,
  Receipt,
  Timer,
  ShieldCheck,
  Search,
  ArrowRight,
} from "lucide-react";

import ErrorBoundary from "@/components/ui/ErrorBoundary";
import EmptyState from "@/components/ui/EmptyState";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";
import { COPY } from "@/lib/copy";
import { useAuth } from "@/lib/auth-context";
import ConnectGmailButton from "@/components/ui/ConnectGmailButton";
import AuthErrorBanner from "@/components/ui/AuthErrorBanner";
import ScanButton from "@/components/dashboard/ScanButton";
import SubscriptionSummary from "@/components/dashboard/SubscriptionSummary";
import SubscriptionList from "@/components/dashboard/SubscriptionList";
import CategoryChart from "@/components/dashboard/CategoryChart";
import FilteredEmails from "@/components/dashboard/FilteredEmails";
import ManualEntryModal from "@/components/dashboard/ManualEntryModal";
import EditSubscriptionModal from "@/components/dashboard/EditSubscriptionModal";
import TrialTracker from "@/components/dashboard/TrialTracker";
import AddTrialModal from "@/components/dashboard/AddTrialModal";
import NotificationBanner from "@/components/dashboard/NotificationBanner";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import { useTrials } from "@/hooks/useTrials";
import {
  clearAllEmails,
  clearAllTrials,
  getAllEmails,
  getLastScanInfo,
  storeClassifiedEmails,
  storeTrials,
} from "@/lib/email-db";
import {
  detectSubscriptions,
  type DetectedSubscription,
  type DetectionStats,
} from "@/lib/subscription-matcher";
import { detectTrials } from "@/lib/trial-detector";
import { KNOWN_SERVICES } from "@/data/known-services";
import type { ClassifiedEmail } from "@/lib/email-classifier";
import type { ScanResult } from "@/lib/email-scanner";
import type { EmailMessage } from "@/lib/gmail-api";

export default function DashboardPage() {
  const { user, signOut } = useAuth();

  const {
    subscriptions,
    isLoading,
    needsInput,
    monthlyTotal,
    yearlyTotal,
    primaryCurrency,
    addSubscription,
    editSubscription,
    hideSubscription,
    replaceAll,
    reload,
    clearAll: clearSubs,
  } = useSubscriptions();

  const {
    trials,
    activeTrials,
    expiringSoon,
    addTrial,
    dismissTrial,
    reload: refreshTrials,
  } = useTrials();

  const [promoEmails, setPromoEmails] = useState<ClassifiedEmail[]>([]);
  const [unmatchedEmails, setUnmatchedEmails] = useState<ClassifiedEmail[]>([]);
  const [ignoredEmails, setIgnoredEmails] = useState<ClassifiedEmail[]>([]);
  const [stats, setStats] = useState<DetectionStats | null>(null);
  const [hasEmails, setHasEmails] = useState(false);
  const [lastScan, setLastScan] = useState<{
    date: string;
    count: number;
  } | null>(null);
  const [clearing, setClearing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addTrialOpen, setAddTrialOpen] = useState(false);
  const [editSub, setEditSub] = useState<DetectedSubscription | null>(null);

  const hasLoaded = useRef(false);

  // Initial Data Load
  useEffect(() => {
    if (hasLoaded.current) return;
    hasLoaded.current = true;

    (async () => {
      const [emails, scanInfo] = await Promise.all([
        getAllEmails(),
        getLastScanInfo(),
      ]);
      setLastScan(scanInfo);
      setHasEmails(emails.length > 0);

      // If we have emails locally, re-run matcher to refresh UI
      if (emails.length > 0) {
        await runMatcher(emails);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check Onboarding Status
  useEffect(() => {
    if (typeof window === "undefined") return;
    const completed =
      window.localStorage.getItem("leech-onboarding-complete") === "true";
    setShowOnboarding(!completed);
  }, []);

  // Auto-scan trigger after onboarding if authenticated
  useEffect(() => {
    if (user && !showOnboarding && !hasEmails && !analyzing && !lastScan) {
      // Small delay to ensure everything is mounted
      const timer = setTimeout(() => {
        const scanBtn = document.getElementById(
          "scan-btn",
        ) as HTMLButtonElement | null;
        if (scanBtn) {
          scanBtn.click();
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [user, showOnboarding, hasEmails, analyzing, lastScan]);

  const runMatcher = useCallback(
    async (emails?: EmailMessage[]) => {
      setAnalyzing(true);
      try {
        const allEmails = emails ?? (await getAllEmails());
        const result = await detectSubscriptions(allEmails);
        await storeClassifiedEmails(result.classifiedEmails);
        await replaceAll(result.subscriptions);

        setPromoEmails(result.promotionalEmails);
        setUnmatchedEmails(result.unmatchedEmails);
        setIgnoredEmails(result.ignoredEmails);
        setStats(result.stats);

        const trialEmails = result.classifiedEmails.filter(
          (email) => email.classification === "trial",
        );
        if (trialEmails.length > 0) {
          const detectedTrials = detectTrials(
            trialEmails,
            result.classifiedEmails,
          );
          if (detectedTrials.length > 0) {
            await storeTrials(detectedTrials);
            await refreshTrials();
          }
        } else {
          // Refresh anyway to keep view in sync (e.g., removed trials)
          await refreshTrials();
        }
      } catch (error) {
        console.error("Matching error:", error);
      } finally {
        setAnalyzing(false);
      }
    },
    [replaceAll, refreshTrials],
  );

  const handleScanComplete = useCallback(
    async (_: ScanResult) => {
      setRefreshKey((k) => k + 1);
      const scanInfo = await getLastScanInfo();
      setLastScan(scanInfo);
      setHasEmails(true);
      await runMatcher();
    },
    [runMatcher],
  );

  const handleClearData = useCallback(async () => {
    if (!confirm(COPY.clearData.warning)) return;
    setClearing(true);
    try {
      await clearAllEmails();
      await clearAllTrials();
      await clearSubs();
      await refreshTrials();
      setPromoEmails([]);
      setUnmatchedEmails([]);
      setIgnoredEmails([]);
      setStats(null);
      setHasEmails(false);
      setLastScan(null);
      setRefreshKey((k) => k + 1);
      alert(COPY.settings.cleared);
    } catch (error) {
      console.error("Failed to clear data", error);
    } finally {
      setClearing(false);
    }
  }, [clearSubs, refreshTrials]);

  const handleFixNow = useCallback(() => {
    const first = needsInput[0];
    if (first) setEditSub(first);
  }, [needsInput]);

  const handleEditSave = useCallback(
    async (id: string, updates: Partial<DetectedSubscription>) => {
      await editSubscription(id, updates);
      await reload();
    },
    [editSubscription, reload],
  );

  const handleAddSub = useCallback(
    async (sub: DetectedSubscription) => {
      await addSubscription(sub);
      await reload();
    },
    [addSubscription, reload],
  );

  const handleHideSub = useCallback(
    async (id: string) => {
      await hideSubscription(id);
      await reload();
    },
    [hideSubscription, reload],
  );

  const handleStartScan = useCallback(() => {
    const btn = document.getElementById("scan-btn") as HTMLButtonElement | null;
    btn?.click();
  }, []);

  const handleConnectGmail = useCallback(() => {
    const btn = document.getElementById(
      "dashboard-connect",
    ) as HTMLButtonElement | null;
    btn?.click();
  }, []);

  const handleOnboardingComplete = useCallback(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("leech-onboarding-complete", "true");
    }
    setShowOnboarding(false);
    // Auto-scan is handled by useEffect
  }, []);

  const summaryShouldShow = !isLoading && subscriptions.length > 0;
  const isFirstVisit = !lastScan;
  const emptyCopy = isFirstVisit
    ? COPY.dashboard.firstVisit
    : COPY.dashboard.noSubscriptions;

  return (
    <div className="container mx-auto max-w-5xl px-4 py-8">
      <AuthErrorBanner />

      <ErrorBoundary>
        {showOnboarding ? (
          <OnboardingFlow
            onComplete={handleOnboardingComplete}
            onConnectGmail={handleConnectGmail}
            isAuthenticated={!!user}
          />
        ) : user ? (
          <>
            {/* Header / User Info */}
            <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                {user.picture ? (
                  <div className="relative">
                    <Image
                      src={user.picture}
                      alt="Profile"
                      width={56}
                      height={56}
                      className="h-14 w-14 rounded-full border-2 border-background shadow-md ring-2 ring-border"
                    />
                    <div className="absolute bottom-0 right-0 h-4 w-4 rounded-full bg-green-500 ring-2 ring-background" />
                  </div>
                ) : (
                  <div className="h-14 w-14 rounded-full border-2 border-background bg-accent/10 flex items-center justify-center text-accent text-xl font-bold ring-2 ring-border shadow-md">
                    {user.name?.[0] ?? "U"}
                  </div>
                )}
                <div>
                  <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                    Welcome, {user.name.split(" ")[0]}
                    <span className="text-2xl animate-in fade-in zoom-in duration-500">
                      👋
                    </span>
                  </h1>
                  <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-green-500" />
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                <Link
                  href="/settings"
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted hover:border-muted-foreground/30 transition-all shadow-sm"
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </Link>
                <button
                  onClick={signOut}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-muted-foreground hover:text-red-500 hover:bg-red-500/5 hover:border-red-200 transition-all shadow-sm"
                >
                  <LogOut className="h-4 w-4" />
                  Disconnect
                </button>
              </div>
            </div>

            <NotificationBanner />

            {/* Summary Cards */}
            {summaryShouldShow && (
              <SubscriptionSummary
                subscriptions={subscriptions}
                primaryCurrency={primaryCurrency}
                monthlyTotal={monthlyTotal}
                yearlyTotal={yearlyTotal}
                needsInputCount={needsInput.length}
                onFixNow={needsInput.length > 0 ? handleFixNow : undefined}
                activeTrialCount={activeTrials.length}
                expiringSoonCount={expiringSoon.length}
              />
            )}

            {/* Category Chart */}
            {!isLoading &&
              subscriptions.filter((s) => !s.isHidden).length > 0 && (
                <CategoryChart
                  subscriptions={subscriptions}
                  primaryCurrency={primaryCurrency}
                />
              )}

            {/* Scan Status & Controls */}
            {lastScan && (
              <div className="glass-card mb-8 rounded-xl p-5 border border-border/50 shadow-sm bg-card/40 backdrop-blur-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-accent/10 text-accent mt-0.5">
                    <Search className="h-4 w-4" />
                  </div>
                  <div className="text-sm">
                    <p className="font-medium text-foreground">
                      Last scan: {lastScan.date}
                    </p>
                    <p className="text-muted-foreground mt-0.5">
                      Analyzed {lastScan.count} emails
                      {stats && (
                        <span className="hidden sm:inline">
                          {" "}
                          · Found {stats.receipts} receipts, {stats.promotional}{" "}
                          promos
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => runMatcher()}
                  disabled={analyzing}
                  className="w-full md:w-auto px-4 py-2.5 rounded-lg bg-accent/10 text-accent text-sm font-semibold hover:bg-accent/20 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      Re-analyze Data
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Main Actions Bar */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center justify-between">
              <div className="w-full sm:w-auto" key={refreshKey}>
                <ScanButton onScanComplete={handleScanComplete} />
              </div>
              <div className="flex gap-3 w-full sm:w-auto">
                <button
                  onClick={() => setAddModalOpen(true)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-card/30 px-5 py-2.5 text-sm font-medium text-foreground hover:bg-accent/5 hover:border-accent/40 hover:text-accent transition-all shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add Subscription
                </button>
                <button
                  onClick={() => setAddTrialOpen(true)}
                  className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-card/30 px-5 py-2.5 text-sm font-medium text-foreground hover:bg-orange-500/5 hover:border-orange-500/40 hover:text-orange-500 transition-all shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add Trial
                </button>
              </div>
            </div>

            {/* Trial Tracker Section */}
            <section className="mb-12">
              <div className="flex items-center gap-2 mb-4">
                <Timer className="h-5 w-5 text-orange-500" />
                <h2 className="text-lg font-bold text-foreground">
                  Trial Tracker
                </h2>
              </div>

              {trials.length === 0 ? (
                <EmptyState
                  icon={Timer}
                  title={COPY.trialTracker.noTrials.title}
                  description={COPY.trialTracker.noTrials.description}
                  actionLabel="Add a Trial manually"
                  onAction={() => setAddTrialOpen(true)}
                  compact
                />
              ) : (
                <TrialTracker
                  trials={trials}
                  onDismiss={dismissTrial}
                  onAddTrial={() => setAddTrialOpen(true)}
                />
              )}
            </section>

            {/* Analyzing Indicator */}
            {analyzing && (
              <div className="my-8 text-center p-8 glass-card rounded-2xl animate-pulse flex flex-col items-center">
                <div className="p-3 rounded-full bg-accent/10 text-accent mb-4">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
                <h3 className="text-lg font-medium text-foreground">
                  {COPY.scanning.analyzing}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Just a moment while we crunch the numbers.
                </p>
              </div>
            )}

            {/* Subscriptions List Section */}
            <section className="mb-12">
              <div className="flex items-center gap-2 mb-4">
                <Receipt className="h-5 w-5 text-accent" />
                <h2 className="text-lg font-bold text-foreground">
                  Active Subscriptions
                </h2>
              </div>

              {!isLoading && subscriptions.length === 0 ? (
                <EmptyState
                  icon={Receipt}
                  title={emptyCopy.title}
                  description={emptyCopy.description}
                  actionLabel={emptyCopy.action}
                  onAction={handleStartScan}
                />
              ) : (
                <SubscriptionList
                  subscriptions={subscriptions}
                  primaryCurrency={primaryCurrency}
                  onEdit={(sub) => setEditSub(sub)}
                  onHide={handleHideSub}
                />
              )}
            </section>

            {/* Filtered Emails (Debug/Info) */}
            <section className="mb-12">
              <FilteredEmails
                promotionalEmails={promoEmails}
                unmatchedEmails={unmatchedEmails}
                ignoredEmails={ignoredEmails}
                stats={stats}
              />
            </section>

            {/* Data Management Footer */}
            <div className="mt-12 pt-8 border-t border-border">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-6 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-border/50">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Data Privacy & Local Storage
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 max-w-md">
                      All your data is stored locally in your browser. We never
                      see it. You can wipe everything from this device at any
                      time.
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClearData}
                  disabled={clearing}
                  className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-red-600 bg-red-50 dark:bg-red-950/20 hover:bg-red-100 dark:hover:bg-red-900/30 disabled:opacity-50 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                  {clearing ? "Deleting..." : "Delete all local data"}
                </button>
              </div>
            </div>

            {/* Modals */}
            <ManualEntryModal
              isOpen={addModalOpen}
              onClose={() => setAddModalOpen(false)}
              onAdd={handleAddSub}
            />
            <EditSubscriptionModal
              isOpen={!!editSub}
              subscription={editSub}
              onClose={() => setEditSub(null)}
              onSave={handleEditSave}
            />
            <AddTrialModal
              isOpen={addTrialOpen}
              onClose={() => setAddTrialOpen(false)}
              onAdd={addTrial}
            />
          </>
        ) : (
          /* Unauthenticated State */
          <div className="flex min-h-[70vh] flex-col items-center justify-center text-center px-4 animate-in fade-in duration-700">
            <div className="mb-8 p-6 rounded-3xl bg-gradient-to-br from-accent/10 to-purple-500/10 border border-accent/20 shadow-2xl shadow-accent/5 relative group">
              <div className="absolute inset-0 bg-accent/20 blur-xl rounded-full opacity-20 group-hover:opacity-40 transition-opacity" />
              <Ghost className="h-16 w-16 text-accent relative z-10" />
            </div>

            <h1 className="mb-4 text-4xl font-extrabold tracking-tight sm:text-5xl text-foreground">
              Connect Your <span className="text-accent">Gmail</span>
            </h1>
            <p className="mb-10 max-w-md text-lg text-muted-foreground leading-relaxed">
              To find your hidden subscriptions, we need to scan your receipts.
              Don't worry — everything happens locally on your device.
            </p>

            <div className="flex flex-col gap-4 w-full max-w-sm">
              <ConnectGmailButton size="lg" id="dashboard-connect" />
              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase tracking-widest font-medium">
                  <span className="bg-background px-4 text-muted-foreground">
                    Or
                  </span>
                </div>
              </div>
              <button
                onClick={() => setAddModalOpen(true)}
                className="group w-full py-3.5 rounded-xl border border-border bg-card hover:bg-accent/5 hover:border-accent/30 text-foreground font-medium transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow"
              >
                <Plus className="h-4 w-4 text-muted-foreground group-hover:text-accent transition-colors" />
                Add Subscription Manually
              </button>
            </div>

            <p className="mt-8 text-xs text-muted-foreground flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">
              <ShieldCheck className="h-3.5 w-3.5" />
              By connecting, you agree to our{" "}
              <Link
                href="/privacy"
                className="underline underline-offset-2 hover:text-foreground"
              >
                Privacy Policy
              </Link>
              .
            </p>

            <ManualEntryModal
              isOpen={addModalOpen}
              onClose={() => setAddModalOpen(false)}
              onAdd={handleAddSub}
            />
          </div>
        )}
      </ErrorBoundary>
    </div>
  );
}
