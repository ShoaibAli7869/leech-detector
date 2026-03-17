"use client";

import { useMemo, useState, useEffect } from "react";
import type { DetectedTrial } from "@/lib/trial-detector";
import { formatCurrency } from "@/lib/currencies";
import {
  downloadCalendarEvent,
  downloadAllTrialEvents,
} from "@/lib/calendar-export";
import {
  requestNotificationPermission,
  getNotificationPermission,
  supportsNotifications,
} from "@/lib/notifications";
import {
  AlertTriangle,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  FileText,
  Plus,
  X,
} from "lucide-react";

interface TrialTrackerProps {
  trials: DetectedTrial[];
  onDismiss: (id: string) => void;
  onAddTrial: () => void;
}

type TrialStatus =
  | "active"
  | "expiring-soon"
  | "expired"
  | "converted"
  | "unknown";

const DAY_MS = 24 * 60 * 60 * 1000;

function safeDate(value: string | null): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatRange(start: string | null, end: string | null): string {
  const s = safeDate(start);
  const e = safeDate(end);
  if (!s || !e) return "Dates unavailable";
  const options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
  };
  return `${s.toLocaleDateString(undefined, options)} — ${e.toLocaleDateString(
    undefined,
    options,
  )}`;
}

function daysBetween(start: string | null, end: string | null): number | null {
  const s = safeDate(start);
  const e = safeDate(end);
  if (!s || !e) return null;
  return Math.max(0, Math.round((e.getTime() - s.getTime()) / DAY_MS));
}

function elapsedDays(start: string | null, now: Date): number | null {
  const s = safeDate(start);
  if (!s) return null;
  return Math.max(0, Math.round((now.getTime() - s.getTime()) / DAY_MS));
}

function daysUntil(end: string | null, now: Date): number | null {
  const e = safeDate(end);
  if (!e) return null;
  return Math.ceil((e.getTime() - now.getTime()) / DAY_MS);
}

function countdownLabel(days: number | null): string {
  if (days === null) return "UNKNOWN END DATE";
  if (days < 0) return `EXPIRED ${Math.abs(days)} DAYS AGO`;
  if (days === 0) return "EXPIRES TODAY";
  if (days === 1) return "1 DAY LEFT";
  return `${days} DAYS LEFT`;
}

function progressPercentage(trial: DetectedTrial, now: Date): number {
  const total =
    trial.trialDurationDays ??
    daysBetween(trial.trialStartDate, trial.trialEndDate);
  if (!total || total <= 0) return 0;
  const elapsed = elapsedDays(trial.trialStartDate, now) ?? 0;
  return Math.min(100, Math.max(0, Math.round((elapsed / total) * 100)));
}

function progressColor(pct: number): string {
  if (pct < 50) return "bg-gradient-to-r from-emerald-400 to-emerald-500";
  if (pct <= 80) return "bg-gradient-to-r from-amber-300 to-amber-400";
  return "bg-gradient-to-r from-rose-400 to-rose-500";
}

function priceLabel(trial: DetectedTrial): string | null {
  if (trial.postTrialAmount == null) return null;
  const freq =
    trial.postTrialFrequency === "yearly"
      ? "/yr"
      : trial.postTrialFrequency === "weekly"
        ? "/wk"
        : "/mo";
  try {
    return `Will charge: ${formatCurrency(
      trial.postTrialAmount,
      trial.postTrialCurrency || "USD",
    )}${freq}`;
  } catch {
    return `Will charge: ${trial.postTrialAmount} ${
      trial.postTrialCurrency || "USD"
    }${freq}`;
  }
}

function cancelAction(trial: DetectedTrial): {
  href: string;
  label: string;
  external: boolean;
} | null {
  if (trial.cancellationUrl) {
    return {
      href: trial.cancellationUrl,
      label: "Cancel Before Conversion",
      external: true,
    };
  }
  if (trial.cancellationGuideExists && trial.serviceId) {
    return {
      href: `/guides/${trial.serviceId}`,
      label: "View Cancellation Guide",
      external: false,
    };
  }
  return null;
}

export default function TrialTracker({
  trials,
  onDismiss,
  onAddTrial,
}: TrialTrackerProps) {
  const [notifPermission, setNotifPermission] =
    useState<NotificationPermission>("default");
  const [showExpired, setShowExpired] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!supportsNotifications()) {
      setNotifPermission("denied");
      return;
    }
    setNotifPermission(getNotificationPermission());
  }, []);

  const handleEnableNotifications = async () => {
    if (!supportsNotifications()) return;
    const perm = await requestNotificationPermission();
    setNotifPermission(perm);
  };

  const now = new Date();

  const expiringSoon = useMemo(
    () => trials.filter((t) => t.trialStatus === "expiring-soon"),
    [trials],
  );
  const active = useMemo(
    () => trials.filter((t) => t.trialStatus === "active"),
    [trials],
  );
  const expiredOrConverted = useMemo(
    () =>
      trials.filter((t) =>
        ["expired", "converted"].includes(t.trialStatus as TrialStatus),
      ),
    [trials],
  );

  const activeForExport = useMemo(
    () => [...expiringSoon, ...active],
    [active, expiringSoon],
  );

  if (!trials.length) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 p-6 text-center text-slate-300">
        <p className="text-lg font-semibold text-white">
          No active trials detected.
        </p>
        <p className="mt-2 text-sm">
          We&apos;ll automatically detect free trials from your email.
        </p>
        <button
          onClick={onAddTrial}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-300"
        >
          <Plus className="h-4 w-4" /> Add a Trial Manually
        </button>
      </div>
    );
  }

  const TrialCard = ({
    trial,
    accent,
  }: {
    trial: DetectedTrial;
    accent: "red" | "green";
  }) => {
    const pct = progressPercentage(trial, now);
    const daysLeftValue = daysUntil(trial.trialEndDate, now);
    const countdown = countdownLabel(daysLeftValue);
    const price = priceLabel(trial);
    const cancel = cancelAction(trial);
    const CancelIcon = cancel?.external ? ExternalLink : FileText;

    return (
      <div
        className={`rounded-xl border border-slate-700/60 bg-slate-900/70 p-4 shadow transition hover:border-slate-600/80 ${
          accent === "red"
            ? "border-l-4 border-l-amber-500/70"
            : "border-l-4 border-l-emerald-500/70"
        }`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            {accent === "red" ? (
              <AlertTriangle className="h-8 w-8 text-amber-500" />
            ) : (
              <CheckCircle2 className="h-8 w-8 text-emerald-500" />
            )}
            <div>
              <div className="text-lg font-semibold text-white">
                {trial.serviceName}
              </div>
              <div
                className={`text-sm font-semibold ${
                  accent === "red" ? "text-amber-300" : "text-emerald-300"
                }`}
              >
                {countdown}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 text-xs text-slate-300">
            {trial.trialStartDate && trial.trialEndDate && (
              <span className="rounded bg-slate-800/80 px-2 py-1">
                {formatRange(trial.trialStartDate, trial.trialEndDate)}
              </span>
            )}
            {price && (
              <span className="rounded bg-slate-800/80 px-2 py-1">{price}</span>
            )}
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Progress</span>
            <span>{pct}%</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-slate-800">
            <div
              className={`h-2 rounded-full ${progressColor(pct)}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {cancel ? (
            <a
              href={cancel.href}
              target={cancel.external ? "_blank" : undefined}
              rel={cancel.external ? "noreferrer" : undefined}
              className="inline-flex items-center gap-2 rounded bg-rose-600 px-3 py-2 text-sm font-semibold text-white shadow hover:bg-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-400"
            >
              <CancelIcon className="h-4 w-4" />
              {cancel.label}
            </a>
          ) : (
            <button
              type="button"
              disabled
              title="No cancellation link available"
              className="cursor-not-allowed rounded bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-500"
            >
              Cancel Before Conversion
            </button>
          )}

          <button
            onClick={() => downloadCalendarEvent(trial)}
            className="inline-flex items-center gap-2 rounded bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <Calendar className="h-4 w-4" /> Calendar
          </button>

          <button
            onClick={() => onDismiss(trial.id)}
            className="inline-flex items-center gap-2 rounded border border-slate-600 px-3 py-2 text-sm font-semibold text-slate-200 hover:border-slate-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-slate-400"
          >
            <X className="h-4 w-4" /> Dismiss
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-6 text-slate-100 shadow-lg backdrop-blur">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            <Clock className="h-6 w-6 text-amber-500" /> Trial Tracker
          </h2>
          <p className="text-sm text-slate-400">
            Stay ahead of upcoming charges from free trials.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {notifPermission !== "granted" && (
            <button
              onClick={handleEnableNotifications}
              className="inline-flex items-center gap-2 rounded bg-amber-600 px-3 py-2 text-sm font-semibold text-white shadow hover:bg-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-300"
            >
              <Bell className="h-4 w-4" /> Enable Notifications
            </button>
          )}
          {activeForExport.length > 0 && (
            <button
              onClick={() => downloadAllTrialEvents(activeForExport)}
              className="inline-flex items-center gap-2 rounded bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            >
              <Calendar className="h-4 w-4" /> Export All to Calendar
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 space-y-5">
        {expiringSoon.length > 0 && (
          <section className="space-y-3">
            <div className="text-sm font-semibold text-amber-300">
              EXPIRING SOON
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {expiringSoon.map((trial) => (
                <TrialCard key={trial.id} trial={trial} accent="red" />
              ))}
            </div>
          </section>
        )}

        {active.length > 0 && (
          <section className="space-y-3">
            <div className="text-sm font-semibold text-emerald-300">
              ACTIVE TRIALS
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {active.map((trial) => (
                <TrialCard key={trial.id} trial={trial} accent="green" />
              ))}
            </div>
          </section>
        )}

        {expiredOrConverted.length > 0 && (
          <section className="space-y-2">
            <button
              onClick={() => setShowExpired((v) => !v)}
              className="flex w-full items-center justify-between rounded bg-slate-800/80 px-3 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-700/80"
            >
              <span>EXPIRED / CONVERTED</span>
              <span>
                {showExpired ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </span>
            </button>
            {showExpired && (
              <div className="space-y-2 rounded border border-slate-800 bg-slate-900/60 p-3 text-sm text-slate-300">
                {expiredOrConverted.map((trial) => (
                  <div
                    key={trial.id}
                    className="flex items-center justify-between"
                  >
                    <span className="truncate">
                      {trial.serviceName} —{" "}
                      {trial.trialEndDate
                        ? `Expired ${new Date(
                            trial.trialEndDate,
                          ).toLocaleDateString()}`
                        : "Ended"}
                    </span>
                    <button
                      onClick={() => onDismiss(trial.id)}
                      className="rounded px-2 py-1 text-xs text-slate-400 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      <div className="mt-4 text-sm text-slate-400">
        Need to keep an eye on something specific?{" "}
        <button
          onClick={onAddTrial}
          className="font-semibold text-emerald-400 underline-offset-2 hover:underline"
        >
          Add a trial manually
        </button>
        .
      </div>
    </div>
  );
}
