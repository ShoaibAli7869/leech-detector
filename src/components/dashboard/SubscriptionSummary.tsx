"use client";

import { useMemo } from "react";
import type { DetectedSubscription } from "@/lib/subscription-matcher";
import { formatCurrency } from "@/lib/currencies";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Trash2,
} from "lucide-react";

interface SubscriptionSummaryProps {
  subscriptions: DetectedSubscription[];
  primaryCurrency: string;
  monthlyTotal: number;
  yearlyTotal: number;
  needsInputCount: number;
  onFixNow?: () => void;
  activeTrialCount?: number;
  expiringSoonCount?: number;
}

function shockComparison(yearly: number, currency: string): string | null {
  if (yearly <= 0) return null;

  if (currency === "PKR") {
    if (yearly < 20000) return "a few nice dinners out";
    if (yearly < 50000) return "a new phone";
    if (yearly < 150000) return "a short vacation";
    return "several months of utilities";
  }

  if (yearly < 500) return `${Math.round(yearly / 15)} months of streaming`;
  if (yearly < 1500) return "a new smartphone";
  if (yearly < 3000) return "a vacation";
  if (yearly < 5000)
    return `${Math.round(yearly / 400)} months of car payments`;
  return "a significant portion of rent";
}

export default function SubscriptionSummary({
  subscriptions,
  primaryCurrency,
  monthlyTotal,
  yearlyTotal,
  needsInputCount,
  onFixNow,
  activeTrialCount = 0,
  expiringSoonCount = 0,
}: SubscriptionSummaryProps) {
  const activeCount = useMemo(
    () =>
      subscriptions.filter((s) => s.status === "active" && !s.isHidden).length,
    [subscriptions],
  );

  const dailyCost = yearlyTotal / 365;
  const shock = shockComparison(yearlyTotal, primaryCurrency);
  const hasAmounts = monthlyTotal > 0;

  // Third card: unknown/wasted or needs input
  const wastedSubs = useMemo(
    () =>
      subscriptions.filter(
        (s) =>
          !s.isHidden && (s.status === "unknown" || s.status === "cancelled"),
      ),
    [subscriptions],
  );
  const wastedTotal = wastedSubs.reduce(
    (s, sub) => s + (sub.normalizedMonthlyAmount || 0),
    0,
  );

  const hasTrials = activeTrialCount > 0;

  return (
    <div
      className={`grid grid-cols-1 gap-3 mb-6 ${hasTrials ? "sm:grid-cols-4" : "sm:grid-cols-3"}`}
    >
      {/* Monthly */}
      <div className="glass-card rounded-2xl p-5 border-l-4 border-green-500/40">
        <div className="flex items-center gap-2 mb-2">
          <DollarSign className="h-5 w-5 text-green-400" />
          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
            Monthly
          </span>
        </div>
        {hasAmounts ? (
          <>
            <p className="text-foreground text-2xl font-bold">
              {formatCurrency(monthlyTotal, primaryCurrency)}
            </p>
            <p className="text-muted text-xs mt-1">
              per month · {activeCount} active sub{activeCount !== 1 ? "s" : ""}
            </p>
          </>
        ) : (
          <>
            <p className="text-muted-foreground text-lg font-semibold">—</p>
            <p className="text-muted text-xs mt-1">
              {activeCount} active sub{activeCount !== 1 ? "s" : ""} · amounts
              needed
            </p>
          </>
        )}
      </div>

      {/* Yearly */}
      <div className="glass-card rounded-2xl p-5 border-l-4 border-blue-500/40">
        <div className="flex items-center gap-2 mb-2">
          <Calendar className="h-5 w-5 text-blue-400" />
          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
            Yearly
          </span>
        </div>
        {hasAmounts ? (
          <>
            <p className="text-foreground text-2xl font-bold">
              {formatCurrency(yearlyTotal, primaryCurrency)}
            </p>
            <p className="text-muted text-xs mt-1">
              {formatCurrency(dailyCost, primaryCurrency)}/day
              {shock && <> · That&apos;s {shock}</>}
            </p>
          </>
        ) : (
          <>
            <p className="text-muted-foreground text-lg font-semibold">—</p>
            <p className="text-muted text-xs mt-1">
              Enter amounts to see projections
            </p>
          </>
        )}
      </div>

      {/* Third card */}
      <div
        className={`glass-card rounded-2xl p-5 border-l-4 ${
          needsInputCount > 0 ? "border-amber-500/40" : "border-orange-500/40"
        }`}
      >
        <div className="flex items-center gap-2 mb-2">
          {needsInputCount > 0 ? (
            <AlertTriangle className="h-5 w-5 text-amber-400" />
          ) : (
            <Trash2 className="h-5 w-5 text-orange-400" />
          )}
          <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
            {needsInputCount > 0 ? "Unknown" : "Possibly Wasted"}
          </span>
        </div>
        {needsInputCount > 0 ? (
          <>
            <p className="text-foreground text-2xl font-bold">
              {needsInputCount}
            </p>
            <p className="text-muted text-xs mt-1">
              service{needsInputCount !== 1 ? "s" : ""} need amounts{" "}
              {onFixNow && (
                <button
                  onClick={onFixNow}
                  className="inline-flex cursor-pointer items-center gap-1 font-medium text-accent hover:underline"
                >
                  Fix now <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </p>
          </>
        ) : wastedSubs.length > 0 ? (
          <>
            <p className="text-foreground text-2xl font-bold">
              {wastedTotal > 0
                ? formatCurrency(wastedTotal, primaryCurrency)
                : wastedSubs.length}
            </p>
            <p className="text-muted text-xs mt-1">
              {wastedTotal > 0
                ? "/mo potentially wasted"
                : `sub${wastedSubs.length !== 1 ? "s" : ""} inactive`}
            </p>
          </>
        ) : (
          <>
            <div className="flex h-8 items-center">
              <CheckCircle2 className="h-6 w-6 text-green-400" />
            </div>
            <p className="mt-1 text-xs text-muted">
              All subscriptions accounted for
            </p>
          </>
        )}
      </div>

      {/* Trial card */}
      {hasTrials && (
        <div className="glass-card rounded-2xl p-5 border-l-4 border-amber-500/40">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="h-5 w-5 text-amber-400" />
            <span className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
              Trials
            </span>
          </div>
          <p className="text-foreground text-2xl font-bold">
            {activeTrialCount}
          </p>
          <p className="text-muted text-xs mt-1">
            active trial{activeTrialCount !== 1 ? "s" : ""}
            {expiringSoonCount > 0 && (
              <span className="text-red-400 font-medium">
                {" "}
                · {expiringSoonCount} expiring!
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}
