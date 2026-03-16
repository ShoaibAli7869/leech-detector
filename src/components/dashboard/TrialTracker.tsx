"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { DetectedTrial } from "@/lib/trial-detector";
import { downloadCalendarEvent, downloadAllTrialEvents } from "@/lib/calendar-export";
import { formatCurrency } from "@/lib/currencies";
import {
  requestNotificationPermission,
  getNotificationPermission,
  supportsNotifications,
} from "@/lib/notifications";

interface TrialTrackerProps {
  activeTrials: DetectedTrial[];
  expiringSoon: DetectedTrial[];
  expired: DetectedTrial[];
  onDismiss: (id: string) => void;
  onAddTrial: () => void;
  allTrials: DetectedTrial[];
}

function fmtDate(iso: string | null): string {
  if (!iso) return "Unknown";
  try { return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }); }
  catch { return iso; }
}

function daysLeft(endDate: string | null): number | null {
  if (!endDate) return null;
  return Math.ceil((new Date(endDate).getTime() - Date.now()) / 864e5);
}

function progressPct(start: string | null, end: string | null): number {
  if (!start || !end) return 0;
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  const total = e - s;
  if (total <= 0) return 100;
  const elapsed = Date.now() - s;
  return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
}

function countdownColor(days: number | null): string {
  if (days === null) return "text-muted-foreground";
  if (days <= 0) return "text-red-400";
  if (days <= 3) return "text-red-400";
  if (days <= 7) return "text-amber-400";
  return "text-green-400";
}

function barColor(days: number | null): string {
  if (days === null) return "bg-muted";
  if (days <= 3) return "bg-red-500";
  if (days <= 7) return "bg-amber-500";
  return "bg-green-500";
}

function TrialCard({
  trial, onDismiss, urgent,
}: {
  trial: DetectedTrial; onDismiss: (id: string) => void; urgent?: boolean;
}) {
  const days = daysLeft(trial.trialEndDate);
  const pct = progressPct(trial.trialStartDate, trial.trialEndDate);

  return (
    <div className={`rounded-xl border p-4 transition-all ${
      urgent ? "border-red-500/30 bg-red-500/[0.04]" : "border-border bg-white/[0.02]"
    }`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-foreground font-semibold">{trial.serviceName}</span>
            {trial.confidence === "low" && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20">Low confidence</span>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          {days !== null ? (
            <span className={`font-bold text-sm ${countdownColor(days)}`}>
              {days <= 0 ? "EXPIRED" : `${days} DAY${days !== 1 ? "S" : ""} LEFT`}
            </span>
          ) : (
            <span className="text-muted text-xs">Unknown end date</span>
          )}
        </div>
      </div>

      <div className="space-y-1.5 text-xs text-muted-foreground mb-3">
        {trial.trialStartDate && trial.trialEndDate && (
          <p>Trial: {fmtDate(trial.trialStartDate)} — {fmtDate(trial.trialEndDate)}</p>
        )}
        {trial.trialDurationDays && (
          <p>{trial.trialDurationDays}-day free trial</p>
        )}
        {trial.postTrialAmount != null && trial.postTrialAmount > 0 && (
          <p className="text-foreground font-medium">
            Will charge: {formatCurrency(trial.postTrialAmount, trial.postTrialCurrency)}
            {trial.postTrialFrequency !== "unknown" && `/${trial.postTrialFrequency.replace("ly", "")}`}
          </p>
        )}
      </div>

      {/* Progress bar */}
      {trial.trialEndDate && (
        <div className="mb-3">
          <div className="h-2 rounded-full bg-white/5 overflow-hidden">
            <div className={`h-full rounded-full transition-all ${barColor(days)}`}
              style={{ width: `${pct}%` }} />
          </div>
          <p className="text-muted text-[10px] mt-1">{pct}% elapsed</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 flex-wrap">
        {trial.cancellationGuideExists && trial.serviceId ? (
          <Link href={`/guides/${trial.serviceId}`}
            className="px-3 py-1.5 rounded-lg bg-accent/10 text-accent text-xs font-medium hover:bg-accent/20 transition-colors">
            Cancel Before Conversion
          </Link>
        ) : trial.cancellationUrl ? (
          <a href={trial.cancellationUrl} target="_blank" rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg bg-accent/10 text-accent text-xs font-medium hover:bg-accent/20 transition-colors">
            Cancel Before Conversion
          </a>
        ) : null}
        <button onClick={() => downloadCalendarEvent(trial)}
          className="px-3 py-1.5 rounded-lg bg-white/5 border border-border text-muted-foreground text-xs cursor-pointer hover:text-foreground transition-colors">
          📅 Add to Calendar
        </button>
        <button onClick={() => onDismiss(trial.id)}
          className="px-3 py-1.5 rounded-lg bg-white/5 border border-border text-muted-foreground text-xs cursor-pointer hover:text-foreground transition-colors">
          ✕ Dismiss
        </button>
      </div>
    </div>
  );
}

export default function TrialTracker({
  activeTrials, expiringSoon, expired, onDismiss, onAddTrial, allTrials,
}: TrialTrackerProps) {
  const [showExpired, setShowExpired] = useState(false);
  const [notifStatus, setNotifStatus] = useState<NotificationPermission>(
    typeof window !== "undefined" && supportsNotifications()
      ? getNotificationPermission()
      : "denied"
  );

  const safeTrials = useMemo(() =>
    activeTrials.filter(t => t.trialStatus === "active"),
    [activeTrials],
  );

  const handleEnableNotifs = async () => {
    const perm = await requestNotificationPermission();
    setNotifStatus(perm);
  };

  const hasAny = activeTrials.length > 0 || expired.length > 0;

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-foreground font-bold text-lg">⏰ Trial Tracker</h2>
        <div className="flex items-center gap-2">
          {notifStatus !== "granted" && supportsNotifications() && (
            <button onClick={handleEnableNotifs}
              className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-medium cursor-pointer hover:bg-amber-500/20 transition-colors">
              🔔 Enable Notifications
            </button>
          )}
          {activeTrials.length > 0 && (
            <button onClick={() => downloadAllTrialEvents(allTrials)}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-border text-muted-foreground text-xs cursor-pointer hover:text-foreground transition-colors">
              📅 Export All to Calendar
            </button>
          )}
        </div>
      </div>

      {!hasAny ? (
        <div className="text-center py-6">
          <p className="text-muted-foreground text-sm mb-1">No active trials detected.</p>
          <p className="text-muted text-xs mb-4">
            We&apos;ll automatically detect free trials from your email and alert you before they convert to paid subscriptions.
          </p>
          <p className="text-muted text-[10px] italic mb-4">
            Notifications work while Leech Detector is open in your browser.
          </p>
          <button onClick={onAddTrial}
            className="px-4 py-2 rounded-lg bg-accent/10 text-accent text-sm font-medium cursor-pointer hover:bg-accent/20 transition-colors">
            + Add a Trial Manually
          </button>
        </div>
      ) : (
        <>
          {/* Expiring Soon */}
          {expiringSoon.length > 0 && (
            <div className="mb-4">
              <p className="text-red-400 text-xs font-semibold uppercase tracking-wider mb-2">
                ⚠️ Expiring Soon
              </p>
              <div className="space-y-2">
                {expiringSoon.map(t => (
                  <TrialCard key={t.id} trial={t} onDismiss={onDismiss} urgent />
                ))}
              </div>
            </div>
          )}

          {/* Active */}
          {safeTrials.length > 0 && (
            <div className="mb-4">
              <p className="text-green-400 text-xs font-semibold uppercase tracking-wider mb-2">
                🟢 Active Trials
              </p>
              <div className="space-y-2">
                {safeTrials.map(t => (
                  <TrialCard key={t.id} trial={t} onDismiss={onDismiss} />
                ))}
              </div>
            </div>
          )}

          {/* Expired / Converted */}
          {expired.length > 0 && (
            <div>
              <button onClick={() => setShowExpired(!showExpired)}
                className="flex items-center gap-2 text-muted-foreground text-xs font-semibold uppercase tracking-wider cursor-pointer hover:text-foreground transition-colors mb-2">
                <svg className={`w-3 h-3 transition-transform ${showExpired ? "rotate-90" : ""}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                Expired / Converted ({expired.length})
              </button>
              {showExpired && (
                <div className="space-y-1 pl-5">
                  {expired.map(t => (
                    <p key={t.id} className="text-muted text-xs">
                      {t.serviceName} — {t.trialStatus === "converted"
                        ? `Converted on ${fmtDate(t.trialEndDate)}${t.postTrialAmount ? ` (${formatCurrency(t.postTrialAmount, t.postTrialCurrency)})` : ""}`
                        : `Expired ${fmtDate(t.trialEndDate)} (no charge detected)`
                      }
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Add trial */}
          <div className="mt-4 pt-3 border-t border-border">
            <button onClick={onAddTrial}
              className="text-accent text-xs font-medium cursor-pointer hover:underline">
              + Add a Trial Manually
            </button>
          </div>
        </>
      )}
    </div>
  );
}
