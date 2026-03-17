"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { SubscriptionHealthReport, HealthInsight, OverlapGroup } from "@/types/health";
import type { DetectedSubscription } from "@/lib/subscription-matcher";
import { formatCurrency } from "@/lib/currencies";

interface InsightsPanelProps {
  healthReports: SubscriptionHealthReport[];
  subscriptions: DetectedSubscription[];
  overlaps: OverlapGroup[];
  totalMonthlySpend: number;
  currency: string;
}

type Severity = HealthInsight["severity"];

const severityRank: Record<Severity, number> = {
  danger: 0,
  warning: 1,
  info: 2,
};

const severityIcon: Record<Severity, string> = {
  danger: "🔴",
  warning: "⚠️",
  info: "ℹ️",
};

function formatMoney(amount: number, currency: string) {
  try {
    return formatCurrency(amount, currency);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function summarizeOverlap(overlap: OverlapGroup, currency: string) {
  const savings =
    overlap.potentialSavings != null
      ? `${formatMoney(overlap.potentialSavings, currency)}/mo`
      : null;

  const names = overlap.subscriptions.map((s) => s.serviceName).join(" + ");
  return {
    title: overlap.description,
    description: savings ? `${names} — save ${savings}` : names,
  };
}

function InsightCard({
  insight,
}: {
  insight: HealthInsight & { source?: string };
}) {
  const color =
    insight.severity === "danger"
      ? "border-rose-500/40 bg-rose-500/10"
      : insight.severity === "warning"
      ? "border-amber-500/40 bg-amber-500/10"
      : "border-slate-700 bg-slate-800/40";

  return (
    <div
      className={`flex items-start gap-2 rounded border px-3 py-2 text-sm ${color}`}
    >
      <span className="text-base">{severityIcon[insight.severity]}</span>
      <div className="flex-1">
        <p className="font-semibold text-slate-100">{insight.title}</p>
        <p className="text-slate-300 text-xs leading-snug">{insight.description}</p>
      </div>
      {insight.actionLabel && (
        <Link
          href={insight.actionUrl ?? "#"}
          className="ml-2 shrink-0 text-xs font-semibold text-blue-300 hover:text-blue-200"
        >
          {insight.actionLabel} →
        </Link>
      )}
    </div>
  );
}

export default function InsightsPanel({
  healthReports,
  subscriptions,
  overlaps,
  totalMonthlySpend,
  currency,
}: InsightsPanelProps) {
  const summary = useMemo(() => {
    const total = healthReports.length;
    const avg =
      total === 0
        ? 0
        : Math.round(
            (healthReports.reduce((s, r) => s + (r.overallScore || 0), 0) /
              total) *
              10,
          ) / 10;
    const needsAttention = healthReports.filter((r) =>
      ["poor", "critical"].includes(r.overallRating),
    ).length;

    const zombieWaste = healthReports.reduce(
      (s, r) => s + (r.zombie?.totalWastedAmount ?? 0),
      0,
    );

    const overlapSavings = overlaps.reduce(
      (s, o) => s + (o.potentialSavings ?? 0),
      0,
    );

    const potentialSavings = zombieWaste + overlapSavings;

    return { total, avg, needsAttention, potentialSavings };
  }, [healthReports, overlaps]);

  const categorizedInsights = useMemo(() => {
    const collected: Array<HealthInsight & { source?: string }> = [];

    // Gather from health reports
    for (const report of healthReports) {
      const subName =
        subscriptions.find((s) => s.id === report.subscriptionId)?.serviceName ??
        report.subscriptionId;

      for (const ins of report.insights) {
        collected.push({ ...ins, source: subName });
      }
    }

    // Overlap-specific insights (if not already present)
    for (const ov of overlaps) {
      const { title, description } = summarizeOverlap(ov, currency);
      collected.push({
        type: "overlap",
        severity: "warning",
        title,
        description,
        actionLabel: "Compare",
        actionUrl: "#",
        source: ov.category,
      });
    }

    // Deduplicate by type + description to reduce noise
    const dedup = new Map<string, HealthInsight & { source?: string }>();
    for (const ins of collected) {
      const key = `${ins.type}-${ins.description}`;
      if (!dedup.has(key)) {
        dedup.set(key, ins);
      }
    }

    const list = Array.from(dedup.values()).sort(
      (a, b) => severityRank[a.severity] - severityRank[b.severity],
    );

    return {
      critical: list.filter((i) => i.severity === "danger"),
      warnings: list.filter((i) => i.severity === "warning"),
      info: list.filter((i) => i.severity === "info"),
      hasAny: list.length > 0,
    };
  }, [healthReports, overlaps, subscriptions, currency]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 text-slate-100 shadow-sm">
      <div className="mb-3 flex items-center justify-between text-sm font-semibold text-slate-200">
        <span>🔍 Subscription Insights</span>
      </div>

      {!categorizedInsights.hasAny ? (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-6 text-center text-emerald-200">
          ✅ Your subscriptions look healthy! No issues detected.
        </div>
      ) : (
        <div className="space-y-4">
          {categorizedInsights.critical.length > 0 && (
            <section>
              <div className="mb-2 text-sm font-semibold text-rose-300">
                Critical
              </div>
              <div className="space-y-2">
                {categorizedInsights.critical.map((ins, idx) => (
                  <InsightCard key={`c-${idx}`} insight={ins} />
                ))}
              </div>
            </section>
          )}

          {categorizedInsights.warnings.length > 0 && (
            <section>
              <div className="mb-2 text-sm font-semibold text-amber-300">
                Warnings
              </div>
              <div className="space-y-2">
                {categorizedInsights.warnings.map((ins, idx) => (
                  <InsightCard key={`w-${idx}`} insight={ins} />
                ))}
              </div>
            </section>
          )}

          {categorizedInsights.info.length > 0 && (
            <section>
              <div className="mb-2 text-sm font-semibold text-blue-300">
                Info
              </div>
              <div className="space-y-2">
                {categorizedInsights.info.map((ins, idx) => (
                  <InsightCard key={`i-${idx}`} insight={ins} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-200">
        <div className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Summary
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg bg-slate-800/40 px-3 py-2">
            <span className="text-slate-300">Subscriptions analyzed</span>
            <span className="font-semibold text-slate-100">
              {summary.total}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-800/40 px-3 py-2">
            <span className="text-slate-300">Average health score</span>
            <span className="font-semibold text-slate-100">
              {summary.avg || 0}/100
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-800/40 px-3 py-2">
            <span className="text-slate-300">Need attention</span>
            <span className="font-semibold text-amber-300">
              {summary.needsAttention}
            </span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-800/40 px-3 py-2">
            <span className="text-slate-300">Potential savings</span>
            <span className="font-semibold text-emerald-300">
              {summary.potentialSavings > 0
                ? formatMoney(summary.potentialSavings, currency) + "/mo"
                : "-"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
