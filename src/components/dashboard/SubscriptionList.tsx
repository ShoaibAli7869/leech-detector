"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import type { DetectedSubscription } from "@/lib/subscription-matcher";
import { CATEGORY_CONFIG, type ServiceCategory } from "@/data/known-services";
import { formatCurrency, formatWithFrequency } from "@/lib/currencies";
import { findGuide } from "@/data/cancellation-guides";
import { formatDarkPatternType, getSeverityEmoji } from "@/lib/dark-patterns";
import {
  AlertTriangle,
  Ban,
  Bell,
  CheckCircle2,
  ChevronDown,
  Edit,
  ExternalLink,
  FileText,
  Flag,
  PauseCircle,
  Search,
  Skull,
} from "lucide-react";

type SortMode = "cost" | "name" | "date" | "category";

interface SubscriptionListProps {
  subscriptions: DetectedSubscription[];
  primaryCurrency: string;
  onEdit: (sub: DetectedSubscription) => void;
  onHide: (id: string) => void;
}

const STATUS = {
  active: {
    bg: "bg-green-500/10",
    text: "text-green-400",
    border: "border-green-500/30",
    label: "Active",
  },
  trial: {
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/30",
    label: "Trial",
  },
  cancelled: {
    bg: "bg-red-500/10",
    text: "text-red-400",
    border: "border-red-500/30",
    label: "Cancelled",
  },
  unknown: {
    bg: "bg-orange-500/10",
    text: "text-orange-400",
    border: "border-orange-500/30",
    label: "Unknown",
  },
};

const CARD_BORDER: Record<string, string> = {
  active: "#22c55e",
  trial: "#f59e0b",
  cancelled: "#6b7280",
  unknown: "#f97316",
};

const CONF_DOT: Record<string, { color: string; label: string }> = {
  high: { color: "bg-green-400", label: "High" },
  medium: { color: "bg-yellow-400", label: "Medium" },
  low: { color: "bg-orange-400", label: "Low" },
};

const DIFF_LABELS = [
  "Easy",
  "Moderate",
  "Difficult",
  "Very Difficult",
  "Nightmare",
];
const DIFF_DOTS = (d: number) => "●".repeat(d) + "○".repeat(5 - d);

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function SubscriptionCard({
  sub,
  onEdit,
  onHide,
}: {
  sub: DetectedSubscription;
  onEdit: (s: DetectedSubscription) => void;
  onHide: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const catConfig =
    CATEGORY_CONFIG[sub.category as ServiceCategory] ?? CATEGORY_CONFIG.other;
  const statusStyle = STATUS[sub.status] ?? STATUS.unknown;
  const borderColor = CARD_BORDER[sub.status] ?? CARD_BORDER.unknown;
  const confDot = CONF_DOT[sub.matchConfidence] ?? CONF_DOT.low;
  const hasMissingAmount = !sub.detectedAmount || sub.detectedAmount === 0;

  return (
    <div
      className={`rounded-xl overflow-hidden border border-border transition-all ${sub.isHidden ? "opacity-50" : ""} ${
        sub.status === "active"
          ? "bg-green-500/[0.03]"
          : sub.status === "cancelled"
            ? "bg-white/[0.01]"
            : "bg-white/[0.02]"
      }`}
      style={{ borderLeftWidth: "4px", borderLeftColor: borderColor }}
    >
      {/* Header */}
      <div
        onClick={() => setExpanded(!expanded)}
        className="p-4 cursor-pointer hover:bg-white/[0.03] transition-colors"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-2xl shrink-0">{sub.logoUrl}</span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-foreground font-semibold">
                  {sub.serviceName}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
                >
                  {statusStyle.label}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded"
                  style={{
                    background: catConfig.color + "15",
                    color: catConfig.color,
                  }}
                >
                  {catConfig.label}
                </span>
              </div>
            </div>
          </div>
          <div className="text-right shrink-0">
            {hasMissingAmount ? (
              <div>
                <p className="flex items-center gap-1.5 text-xs font-medium text-amber-400">
                  <AlertTriangle className="h-3 w-3" /> Amount not detected
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(sub);
                  }}
                  className="mt-0.5 cursor-pointer text-[11px] text-accent hover:underline"
                >
                  Enter amount →
                </button>
              </div>
            ) : (
              <>
                <p className="text-foreground font-bold text-sm">
                  {formatWithFrequency(
                    sub.detectedAmount!,
                    sub.detectedCurrency,
                    sub.billingFrequency,
                    sub.normalizedMonthlyAmount,
                  )}
                </p>
                {sub.nextExpectedCharge && (
                  <p className="text-muted text-[10px] mt-0.5">
                    Next: ~{fmtDate(sub.nextExpectedCharge)}
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Meta row */}
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-3 text-[10px] text-muted">
            <span>Last: {fmtDate(sub.lastChargeDate)}</span>
            <span className="flex items-center gap-1">
              <span className={`w-1.5 h-1.5 rounded-full ${confDot.color}`} />
              {confDot.label}
            </span>
            <span>
              {sub.emailCount} email{sub.emailCount !== 1 ? "s" : ""}
            </span>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-muted transition-transform ${
              expanded ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {/* Expanded */}
      {expanded &&
        (() => {
          const guide = sub.serviceId ? findGuide(sub.serviceId) : null;
          return (
            <div className="border-t border-border bg-white/[0.02]">
              <div className="px-4 pt-4 pb-3">
                <div className="p-3 rounded-lg bg-white/[0.03] border border-border space-y-2">
                  <p className="text-muted-foreground text-xs font-medium uppercase tracking-wider">
                    Cancellation
                  </p>
                  {guide ? (
                    <>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <div className="flex gap-0.5">
                          {Array.from({ length: guide.difficulty }).map(
                            (_, i) => (
                              <Skull key={i} className="h-3 w-3" />
                            ),
                          )}
                        </div>
                        <span
                          className={
                            guide.difficulty >= 4
                              ? "font-semibold text-orange-400"
                              : guide.difficulty === 3
                                ? "font-semibold text-yellow-400"
                                : "font-semibold text-green-400"
                          }
                        >
                          {DIFF_LABELS[guide.difficulty - 1]}
                        </span>
                        <span className="text-muted">·</span>
                        <span className="text-muted-foreground">
                          ~{guide.estimatedMinutes} min
                        </span>
                        <span className="text-muted">·</span>
                        <span className="text-muted-foreground">
                          {guide.primaryMethod}
                        </span>
                      </div>
                      {guide.darkPatterns.length > 0 && (
                        <p className="flex items-center gap-1 text-[11px] font-medium text-orange-400/80">
                          <Flag className="h-3 w-3" />{" "}
                          {guide.darkPatterns.length} dark pattern
                          {guide.darkPatterns.length !== 1 ? "s" : ""}
                        </p>
                      )}
                      {guide.warnings[0] && (
                        <p className="flex items-center gap-1 text-[11px] italic text-amber-200/60">
                          <AlertTriangle className="h-3 w-3" />{" "}
                          {guide.warnings[0]}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/guides/${sub.serviceId}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-accent/10 px-4 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent/20"
                        >
                          <FileText className="h-3.5 w-3.5" /> Open Full
                          Cancellation Guide
                        </Link>
                        <a
                          href={guide.cancellationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white/5 px-4 py-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Go Directly
                          to Cancel Page
                        </a>
                      </div>
                    </>
                  ) : sub.cancellationUrl ? (
                    <a
                      href={sub.cancellationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-accent/10 px-4 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent/20"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Cancel This
                      Subscription
                    </a>
                  ) : (
                    <div className="space-y-1">
                      <p className="text-muted text-xs italic">
                        Not in our database.{" "}
                        {sub.senderDomain && (
                          <a
                            href={`https://${sub.senderDomain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-accent hover:underline"
                          >
                            Visit {sub.senderDomain}
                          </a>
                        )}
                      </p>
                      <a
                        href={`mailto:leech-detector@example.com?subject=Guide%20Request:%20${encodeURIComponent(sub.serviceName)}`}
                        className="text-accent text-[11px] hover:underline"
                      >
                        Want us to create a guide? Request one →
                      </a>
                    </div>
                  )}
                  {!guide && (
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-muted-foreground">Difficulty:</span>
                      {sub.cancellationDifficulty != null ? (
                        <span className="text-foreground">
                          <span className="text-accent">
                            {DIFF_DOTS(sub.cancellationDifficulty)}
                          </span>{" "}
                          {DIFF_LABELS[sub.cancellationDifficulty - 1] ??
                            "Unknown"}
                        </span>
                      ) : (
                        <span className="text-muted italic">Not rated</span>
                      )}
                    </div>
                  )}
                  {sub.cancellationNotes && (
                    <p className="text-muted-foreground text-xs italic">
                      {sub.cancellationNotes}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 px-4 pb-3">
                <button
                  onClick={() => onHide(sub.id)}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-white/5 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Ban className="h-3.5 w-3.5" /> Not a subscription
                </button>
                <button
                  onClick={() => onEdit(sub)}
                  className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-white/5 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Edit className="h-3.5 w-3.5" /> Edit details
                </button>
              </div>
              <div className="px-4 pb-4 text-muted text-[11px] border-t border-border/50 pt-2">
                <p>
                  Domain: {sub.senderDomain || "N/A"} · Match: {sub.matchMethod}{" "}
                  ({sub.matchConfidence})
                </p>
                <p>
                  First seen: {fmtDate(sub.firstSeenDate)} · {sub.emailCount}{" "}
                  related email{sub.emailCount !== 1 ? "s" : ""}
                </p>
              </div>
            </div>
          );
        })()}
    </div>
  );
}

/* ─── Group Header ──────────────────────────────────── */

function GroupHeader({
  title,
  icon: Icon,
  count,
  total,
  currency,
  color,
}: {
  title: string;
  icon: React.ElementType;
  count: number;
  total?: number;
  currency?: string;
  color: string;
}) {
  return (
    <div className="mb-3 mt-6 flex items-center gap-2">
      <Icon className="h-4 w-4" style={{ color }} />
      <span className="text-sm font-semibold" style={{ color }}>
        {title}
      </span>
      <span className="text-muted text-xs">({count})</span>
      {total != null && total > 0 && currency && (
        <span className="text-muted-foreground text-xs ml-auto">
          {formatCurrency(total, currency)}/mo
        </span>
      )}
    </div>
  );
}

/* ─── Main List ─────────────────────────────────────── */

export default function SubscriptionList({
  subscriptions,
  primaryCurrency,
  onEdit,
  onHide,
}: SubscriptionListProps) {
  const [sortMode, setSortMode] = useState<SortMode>("cost");
  const [search, setSearch] = useState("");
  const [showHidden, setShowHidden] = useState(false);

  const visible = useMemo(() => {
    let list = subscriptions.filter((s) => showHidden || !s.isHidden);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.serviceName.toLowerCase().includes(q) || s.senderDomain.includes(q),
      );
    }
    return list;
  }, [subscriptions, showHidden, search]);

  const sortFn = useCallback(
    (a: DetectedSubscription, b: DetectedSubscription) => {
      switch (sortMode) {
        case "cost":
          return (
            (b.normalizedMonthlyAmount ?? 0) - (a.normalizedMonthlyAmount ?? 0)
          );
        case "name":
          return a.serviceName.localeCompare(b.serviceName);
        case "date":
          return (
            new Date(b.lastChargeDate).getTime() -
            new Date(a.lastChargeDate).getTime()
          );
        case "category":
          return a.category.localeCompare(b.category);
        default:
          return 0;
      }
    },
    [sortMode],
  );

  // Group
  const needsInput = useMemo(
    () =>
      visible
        .filter(
          (s) =>
            s.status === "active" &&
            (!s.detectedAmount || s.detectedAmount === 0),
        )
        .sort(sortFn),
    [visible, sortFn],
  );
  const activeSubs = useMemo(
    () =>
      visible
        .filter(
          (s) =>
            s.status === "active" && s.detectedAmount && s.detectedAmount > 0,
        )
        .sort(sortFn),
    [visible, sortFn],
  );
  const trialSubs = useMemo(
    () => visible.filter((s) => s.status === "trial").sort(sortFn),
    [visible, sortFn],
  );
  const inactiveSubs = useMemo(
    () =>
      visible
        .filter((s) => s.status === "cancelled" || s.status === "unknown")
        .sort(sortFn),
    [visible, sortFn],
  );

  const activeTotal = activeSubs.reduce(
    (s, sub) => s + (sub.normalizedMonthlyAmount || 0),
    0,
  );

  if (subscriptions.length === 0) return null;

  return (
    <div>
      {/* Toolbar */}
      <div className="glass-card rounded-2xl p-4 mb-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 flex-wrap">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="text"
              placeholder="Search subscriptions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-white/5 border border-border text-foreground placeholder:text-muted text-sm focus:outline-none focus:border-accent/40"
            />
          </div>
          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm cursor-pointer focus:outline-none"
          >
            <option value="cost">Cost (highest)</option>
            <option value="name">Name (A-Z)</option>
            <option value="date">Last charged</option>
            <option value="category">Category</option>
          </select>
          <button
            onClick={() => setShowHidden(!showHidden)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              showHidden
                ? "bg-accent/15 border-accent/30 text-accent"
                : "bg-white/5 border-border text-muted-foreground"
            }`}
          >
            {showHidden ? "Showing hidden" : "Show hidden"}
          </button>
          <span className="text-muted text-xs">
            {visible.length} result{visible.length !== 1 ? "s" : ""}
          </span>
        </div>
      </div>

      {/* Grouped sections */}
      {needsInput.length > 0 && (
        <>
          <GroupHeader
            title="Needs Your Input"
            icon={AlertTriangle}
            count={needsInput.length}
            color="#f59e0b"
          />
          <div className="space-y-2">
            {needsInput.map((s) => (
              <SubscriptionCard
                key={s.id}
                sub={s}
                onEdit={onEdit}
                onHide={onHide}
              />
            ))}
          </div>
        </>
      )}

      {activeSubs.length > 0 && (
        <>
          <GroupHeader
            title="Active Subscriptions"
            icon={CheckCircle2}
            count={activeSubs.length}
            total={activeTotal}
            currency={primaryCurrency}
            color="#22c55e"
          />
          <div className="space-y-2">
            {activeSubs.map((s) => (
              <SubscriptionCard
                key={s.id}
                sub={s}
                onEdit={onEdit}
                onHide={onHide}
              />
            ))}
          </div>
        </>
      )}

      {trialSubs.length > 0 && (
        <>
          <GroupHeader
            title="Trials"
            icon={Bell}
            count={trialSubs.length}
            color="#f59e0b"
          />
          <div className="space-y-2">
            {trialSubs.map((s) => (
              <SubscriptionCard
                key={s.id}
                sub={s}
                onEdit={onEdit}
                onHide={onHide}
              />
            ))}
          </div>
        </>
      )}

      {inactiveSubs.length > 0 && (
        <>
          <GroupHeader
            title="Inactive"
            icon={PauseCircle}
            count={inactiveSubs.length}
            color="#6b7280"
          />
          <div className="space-y-2">
            {inactiveSubs.map((s) => (
              <SubscriptionCard
                key={s.id}
                sub={s}
                onEdit={onEdit}
                onHide={onHide}
              />
            ))}
          </div>
        </>
      )}

      {visible.length === 0 && (
        <div className="glass-card rounded-2xl p-8 text-center">
          <p className="text-muted-foreground text-sm">
            No subscriptions match your search.
          </p>
        </div>
      )}
    </div>
  );
}
