"use client";

import type { DetectedSubscription } from "@/lib/subscription-matcher";
import type { SubscriptionHealthReport, HealthInsight } from "@/types/health";
import { formatCurrency } from "@/lib/currencies";

interface HealthScoreCardProps {
  report: SubscriptionHealthReport;
  subscription: DetectedSubscription;
  onViewDetails: (subscriptionId: string) => void;
}

const ratingConfig = {
  good: { label: "GOOD", color: "#22C55E", bg: "bg-emerald-500/20" },
  fair: { label: "FAIR", color: "#EAB308", bg: "bg-amber-500/20" },
  poor: { label: "POOR", color: "#F97316", bg: "bg-orange-500/20" },
  critical: { label: "CRITICAL", color: "#EF4444", bg: "bg-rose-500/20" },
} as const;

const severityIcon: Record<HealthInsight["severity"], string> = {
  danger: "🔴",
  warning: "⚠️",
  info: "ℹ️",
};

const severityRank: Record<HealthInsight["severity"], number> = {
  danger: 0,
  warning: 1,
  info: 2,
};

const dimensionLabels = [
  { key: "usageScore", label: "Usage" },
  { key: "valueScore", label: "Value" },
  { key: "freedomScore", label: "Freedom" },
  { key: "transparencyScore", label: "Transparency" },
] as const;

function dimensionColor(score: number) {
  if (score >= 75) return "bg-emerald-500";
  if (score >= 50) return "bg-amber-400";
  if (score >= 25) return "bg-orange-500";
  return "bg-rose-500";
}

function formatCurrencySafe(
  amount: number | null | undefined,
  currency = "USD",
) {
  if (amount == null) return "-";
  try {
    return formatCurrency(amount, currency);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function svgCircle(score: number, color: string) {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, score));
  const offset = circumference - (pct / 100) * circumference;

  return (
    <svg width="110" height="110" className="text-slate-100">
      <circle
        cx="55"
        cy="55"
        r={radius}
        fill="none"
        stroke="#1f2937"
        strokeWidth="8"
      />
      <circle
        cx="55"
        cy="55"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 55 55)"
      />
      <text
        x="55"
        y="55"
        textAnchor="middle"
        dy="0.35em"
        className="text-2xl font-bold fill-current"
      >
        {Math.round(pct)}
      </text>
    </svg>
  );
}

export default function HealthScoreCard({
  report,
  subscription,
  onViewDetails,
}: HealthScoreCardProps) {
  const rating = ratingConfig[report.overallRating];
  const insights = [...report.insights]
    .sort((a, b) => severityRank[a.severity] - severityRank[b.severity])
    .slice(0, 3);

  const priceInsight = report.insights.find((i) => i.type === "price-creep");
  const overlapInsight = report.insights.find((i) => i.type === "overlap");

  const priceSummary =
    priceInsight && report.priceCreep.hasPriceCreep
      ? `Price increased ${Math.round(
          report.priceCreep.totalIncreasePercent ?? 0,
        )}%`
      : null;

  const overlapSummary = overlapInsight ? "Similar service detected" : null;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-slate-100 shadow-md">
      <div className="mb-4 flex items-center justify-between text-sm font-semibold text-slate-300">
        <span>Subscription Health</span>
        <span
          className={`rounded-full px-2 py-0.5 text-xs font-bold uppercase ${rating.bg} text-slate-100`}
        >
          {rating.label}
        </span>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center justify-center">
          {svgCircle(report.overallScore, rating.color)}
        </div>
        <div className="flex-1 space-y-3 text-sm">
          {dimensionLabels.map(({ key, label }) => {
            const value = report[key];
            return (
              <div key={key}>
                <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
                  <span>{label}</span>
                  <span className="font-semibold text-slate-100">
                    {Math.round(value)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800">
                  <div
                    className={`h-2 rounded-full ${dimensionColor(value)}`}
                    style={{ width: `${Math.min(100, value)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 space-y-2 text-xs text-slate-300">
        {priceSummary && (
          <div className="flex items-center gap-2">
            <span>⚠️</span>
            <span>{priceSummary}</span>
          </div>
        )}
        {overlapSummary && (
          <div className="flex items-center gap-2">
            <span>⚠️</span>
            <span>{overlapSummary}</span>
          </div>
        )}
        {report.zombie.isZombie && (
          <div className="flex items-center gap-2">
            <span>⚠️</span>
            <span>
              No engagement in {report.zombie.monthsWithoutEngagement} months
            </span>
          </div>
        )}
      </div>

      {insights.length > 0 && (
        <div className="mt-4 space-y-2">
          {insights.map((insight, idx) => (
            <div
              key={`${insight.type}-${idx}`}
              className="flex items-start gap-2 rounded border border-slate-800/50 bg-slate-900/40 px-3 py-2 text-xs"
            >
              <span>{severityIcon[insight.severity]}</span>
              <div>
                <p className="font-semibold text-slate-100">{insight.title}</p>
                <p className="text-slate-400 line-clamp-2">
                  {insight.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div
        className={`mt-4 rounded-lg border px-3 py-2 text-sm ${
          report.recommendationUrgency === "critical"
            ? "border-rose-500/40 bg-rose-500/10"
            : report.recommendationUrgency === "high"
              ? "border-amber-500/40 bg-amber-500/10"
              : report.recommendationUrgency === "medium"
                ? "border-blue-500/40 bg-blue-500/10"
                : "border-slate-700 bg-slate-800/40"
        }`}
      >
        <div className="flex items-center gap-2 font-semibold text-slate-100">
          <span>💡</span>
          <span>Recommendation</span>
        </div>
        <p className="mt-1 text-slate-200">{report.primaryRecommendation}</p>
      </div>

      <button
        onClick={() => onViewDetails(report.subscriptionId || subscription.id)}
        className="mt-4 w-full rounded-lg bg-slate-800/70 px-4 py-2 text-sm font-semibold text-slate-100 transition hover:bg-slate-700/80"
      >
        View Full Report →
      </button>
    </div>
  );
}
