"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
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
  clearAllEmails, getAllEmails, getLastScanInfo,
  storeClassifiedEmails,
} from "@/lib/email-db";
import {
  detectSubscriptions,
  type DetectedSubscription,
  type DetectionStats,
} from "@/lib/subscription-matcher";
import { detectTrials } from "@/lib/trial-detector";
import { storeTrials } from "@/lib/trial-db";
import type { ClassifiedEmail } from "@/lib/email-classifier";
import type { ScanResult } from "@/lib/email-scanner";
import type { EmailMessage } from "@/lib/gmail-api";

export default function DashboardPage() {
  const { user, signOut } = useAuth();

  const {
    subscriptions, isLoading,
    needsInput, monthlyTotal, yearlyTotal, primaryCurrency,
    addSubscription, editSubscription, hideSubscription,
    replaceAll, reload, clearAll: clearSubs,
  } = useSubscriptions();

  const [promoEmails, setPromoEmails] = useState<ClassifiedEmail[]>([]);
  const [unmatchedEmails, setUnmatchedEmails] = useState<ClassifiedEmail[]>([]);
  const [ignoredEmails, setIgnoredEmails] = useState<ClassifiedEmail[]>([]);
  const [stats, setStats] = useState<DetectionStats | null>(null);
  const [hasEmails, setHasEmails] = useState(false);
  const [lastScan, setLastScan] = useState<{ date: string; count: number } | null>(null);
  const [clearing, setClearing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addTrialOpen, setAddTrialOpen] = useState(false);
  const [editSub, setEditSub] = useState<DetectedSubscription | null>(null);

  // Trials
  const {
    trials, activeTrials, expiringSoon, expired,
    addTrial, dismissTrial, reload: reloadTrials,
    hasActiveTrials,
  } = useTrials();

  const hasLoaded = useRef(false);

  useEffect(() => {
    if (hasLoaded.current) return;
    hasLoaded.current = true;
    (async () => {
      const [emails, scanInfo] = await Promise.all([getAllEmails(), getLastScanInfo()]);
      setLastScan(scanInfo);
      setHasEmails(emails.length > 0);
      if (emails.length > 0) {
        await runMatcher(emails);
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const runMatcher = useCallback(async (emails?: EmailMessage[]) => {
    setAnalyzing(true);
    try {
      const all = emails ?? (await getAllEmails());
      const result = await detectSubscriptions(all);
      await storeClassifiedEmails(result.classifiedEmails);
      await replaceAll(result.subscriptions);
      setPromoEmails(result.promotionalEmails);
      setUnmatchedEmails(result.unmatchedEmails);
      setIgnoredEmails(result.ignoredEmails);
      setStats(result.stats);

      // Trial detection
      const trialEmails = result.classifiedEmails.filter(e => e.classification === 'trial');
      if (trialEmails.length > 0) {
        const detectedTrials = detectTrials(trialEmails, result.classifiedEmails);
        await storeTrials(detectedTrials);
        reloadTrials();
      }
    } catch (e) { console.error("Matching error:", e); }
    finally { setAnalyzing(false); }
  }, [replaceAll, reloadTrials]);

  const handleScanComplete = useCallback(async (_: ScanResult) => {
    setRefreshKey(k => k + 1);
    const scanInfo = await getLastScanInfo();
    setLastScan(scanInfo);
    setHasEmails(true);
    await runMatcher();
  }, [runMatcher]);

  const handleClearData = useCallback(async () => {
    if (!confirm("This will delete all locally stored data. Are you sure?")) return;
    setClearing(true);
    try {
      await clearAllEmails();
      await clearSubs();
      setPromoEmails([]); setUnmatchedEmails([]); setIgnoredEmails([]);
      setStats(null); setHasEmails(false); setLastScan(null);
      setRefreshKey(k => k + 1);
    } catch { /* silent */ }
    finally { setClearing(false); }
  }, [clearSubs]);

  const handleFixNow = useCallback(() => {
    const first = needsInput[0];
    if (first) setEditSub(first);
  }, [needsInput]);

  const handleEditSave = useCallback(async (id: string, updates: Partial<DetectedSubscription>) => {
    await editSubscription(id, updates);
  }, [editSubscription]);

  const handleAddSub = useCallback(async (sub: DetectedSubscription) => {
    await addSubscription(sub);
  }, [addSubscription]);

  const handleHideSub = useCallback(async (id: string) => {
    await hideSubscription(id);
  }, [hideSubscription]);

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <AuthErrorBanner />
      <NotificationBanner />

      <div className="max-w-5xl mx-auto">
        {user ? (
          <>
            {/* Welcome */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <img src={user.picture} alt="" className="w-12 h-12 rounded-xl border-2 border-accent/20" />
                  <div>
                    <h1 className="text-2xl font-bold text-foreground">Welcome, {user.name.split(" ")[0]}</h1>
                    <p className="text-muted-foreground text-sm">{user.email}</p>
                  </div>
                </div>
                <button onClick={signOut}
                  className="text-muted-foreground hover:text-foreground text-sm transition-colors cursor-pointer"
                  id="disconnect-btn">
                  Disconnect
                </button>
              </div>
            </div>

            {/* Summary Cards */}
            {!isLoading && subscriptions.length > 0 && (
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
            {!isLoading && subscriptions.filter(s => !s.isHidden).length > 0 && (
              <CategoryChart subscriptions={subscriptions} primaryCurrency={primaryCurrency} />
            )}

            {/* Scan status bar */}
            {lastScan && (
              <div className="glass-card rounded-xl p-3 mb-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="text-sm">
                    <span className="text-muted-foreground">
                      Scanned {lastScan.count} emails
                      {stats && (
                        <span className="text-muted">
                          {" "}· {stats.receipts} receipt{stats.receipts !== 1 ? "s" : ""},
                          {" "}{stats.promotional} promo,
                          {" "}{stats.newsletters + stats.irrelevant} filtered
                        </span>
                      )}
                    </span>
                    {subscriptions.length > 0 && (
                      <span className="text-foreground font-medium">
                        {" "}· {subscriptions.filter(s => !s.isHidden).length} subscriptions
                        {stats && stats.patternMatches > 0 && (
                          <span className="text-muted"> ({stats.knownServiceMatches} known, {stats.patternMatches} detected)</span>
                        )}
                      </span>
                    )}
                  </div>
                  <button onClick={() => runMatcher()} disabled={analyzing}
                    className="px-3 py-1 rounded-lg bg-accent/10 text-accent text-xs font-medium hover:bg-accent/20 transition-colors cursor-pointer disabled:opacity-50">
                    {analyzing ? "Analyzing..." : "Re-analyze"}
                  </button>
                </div>
              </div>
            )}

            {/* Scan Button */}
            <div className="mb-4" key={refreshKey}>
              <ScanButton onScanComplete={handleScanComplete} />
            </div>

            {/* Add Manual */}
            <div className="mb-4 flex flex-wrap gap-2">
              <button onClick={() => setAddModalOpen(true)}
                className="px-5 py-2.5 rounded-xl border-2 border-dashed border-accent/30 text-accent text-sm font-medium hover:bg-accent/5 hover:border-accent/50 transition-colors cursor-pointer flex items-center gap-2">
                <span className="text-lg">+</span> Add Subscription
              </button>
              <button onClick={() => setAddTrialOpen(true)}
                className="px-5 py-2.5 rounded-xl border-2 border-dashed border-amber-500/30 text-amber-400 text-sm font-medium hover:bg-amber-500/5 hover:border-amber-500/50 transition-colors cursor-pointer flex items-center gap-2">
                <span className="text-lg">+</span> Add Trial
              </button>
            </div>

            {/* Trial Tracker */}
            {(hasActiveTrials || expired.length > 0 || !hasEmails) && (
              <div className="mb-4">
                <TrialTracker
                  activeTrials={activeTrials}
                  expiringSoon={expiringSoon}
                  expired={expired}
                  onDismiss={dismissTrial}
                  onAddTrial={() => setAddTrialOpen(true)}
                  allTrials={trials}
                />
              </div>
            )}

            {/* Analyzing indicator */}
            {analyzing && (
              <div className="glass-card rounded-2xl p-6 text-center mb-6">
                <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-foreground font-medium text-sm">Analyzing emails...</p>
                <p className="text-muted text-xs mt-1">Classifying, matching, and detecting patterns</p>
              </div>
            )}

            {/* Subscription List */}
            {!isLoading && (
              <SubscriptionList
                subscriptions={subscriptions}
                primaryCurrency={primaryCurrency}
                onEdit={sub => setEditSub(sub)}
                onHide={handleHideSub}
              />
            )}

            {/* Filtered Emails */}
            <FilteredEmails
              promotionalEmails={promoEmails}
              unmatchedEmails={unmatchedEmails}
              ignoredEmails={ignoredEmails}
              stats={stats}
            />

            {/* Clear Data */}
            <div className="mt-8 pt-6 border-t border-border">
              <div className="flex items-center justify-between">
                <p className="text-muted-foreground text-sm">All data stored locally in your browser</p>
                <button onClick={handleClearData} disabled={clearing}
                  className="px-4 py-2 rounded-lg border border-accent/20 text-accent hover:bg-accent/5 text-sm transition-colors disabled:opacity-50 cursor-pointer">
                  {clearing ? "Clearing..." : "Clear All Local Data"}
                </button>
              </div>
            </div>

            <div className="mt-4 text-center">
              <p className="text-muted text-xs font-mono">Token expires: {new Date(user.expiresAt).toLocaleTimeString()}</p>
            </div>

            {/* Modals */}
            <ManualEntryModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} onAdd={handleAddSub} />
            <EditSubscriptionModal isOpen={!!editSub} subscription={editSub} onClose={() => setEditSub(null)} onSave={handleEditSave} />
            <AddTrialModal isOpen={addTrialOpen} onClose={() => setAddTrialOpen(false)} onAdd={addTrial} />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[70vh] text-center">
            <div className="w-20 h-20 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-4xl mx-auto mb-8">🧛</div>
            <h1 className="text-3xl sm:text-4xl font-bold mb-4">
              Connect Your <span className="gradient-text">Gmail</span>
            </h1>
            <p className="text-muted-foreground text-lg mb-8 leading-relaxed max-w-md">
              To see your subscription analysis, connect your Gmail account.
              Everything happens in your browser — your data never leaves your device.
            </p>
            <div className="mb-8">
              <ConnectGmailButton size="lg" id="dashboard-connect" />
            </div>
            <Link href="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Home
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
