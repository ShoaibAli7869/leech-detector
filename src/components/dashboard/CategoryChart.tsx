"use client";

import { useMemo } from "react";
import type { DetectedSubscription } from "@/lib/subscription-matcher";
import { CATEGORY_CONFIG, type ServiceCategory } from "@/data/known-services";
import { formatCurrency } from "@/lib/currencies";

interface CategoryChartProps {
  subscriptions: DetectedSubscription[];
  primaryCurrency: string;
}

const CAT_COLORS: Record<string, string> = {
  entertainment: "#8B5CF6",
  productivity: "#3B82F6",
  communication: "#10B981",
  "cloud-storage": "#6366F1",
  fitness: "#F59E0B",
  "food-delivery": "#EF4444",
  "news-media": "#EC4899",
  education: "#14B8A6",
  finance: "#F97316",
  "security-vpn": "#6B7280",
  "social-dating": "#E11D48",
  shopping: "#A855F7",
  "developer-tools": "#64748B",
  health: "#22C55E",
  transportation: "#0EA5E9",
  other: "#9CA3AF",
  unknown: "#D1D5DB",
};

interface Segment {
  category: string;
  label: string;
  color: string;
  value: number;
  count: number;
}

export default function CategoryChart({ subscriptions, primaryCurrency }: CategoryChartProps) {
  const active = useMemo(
    () => subscriptions.filter(s => !s.isHidden && s.status !== "cancelled"),
    [subscriptions]
  );

  const segments: Segment[] = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const sub of active) {
      const cat = sub.category || "other";
      const prev = map.get(cat) ?? { count: 0, total: 0 };
      map.set(cat, { count: prev.count + 1, total: prev.total + (sub.normalizedMonthlyAmount || 0) });
    }

    const hasAmounts = Array.from(map.values()).some(v => v.total > 0);

    return Array.from(map.entries())
      .map(([cat, data]) => ({
        category: cat,
        label: CATEGORY_CONFIG[cat as ServiceCategory]?.label ?? cat,
        color: CAT_COLORS[cat] ?? "#9CA3AF",
        value: hasAmounts ? data.total : data.count,
        count: data.count,
      }))
      .sort((a, b) => b.value - a.value);
  }, [active]);

  const total = useMemo(() => segments.reduce((s, seg) => s + seg.value, 0), [segments]);
  const hasAmounts = active.some(s => s.normalizedMonthlyAmount && s.normalizedMonthlyAmount > 0);

  if (active.length === 0) return null;

  // Build SVG donut
  const R = 60, CX = 80, CY = 80, STROKE = 24;
  const CIRCUMFERENCE = 2 * Math.PI * R;
  let offset = 0;

  return (
    <div className="glass-card rounded-2xl p-5 mb-6">
      <h3 className="text-foreground font-semibold text-sm mb-4">Spending by Category</h3>
      {!hasAmounts && (
        <p className="text-muted text-xs mb-3 italic">
          Showing by number of subscriptions (amounts not yet entered)
        </p>
      )}

      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Donut */}
        <div className="shrink-0">
          <svg width="160" height="160" viewBox="0 0 160 160">
            {/* Background ring */}
            <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={STROKE} />
            {/* Segments */}
            {segments.map(seg => {
              const pct = total > 0 ? seg.value / total : 0;
              const dashLen = pct * CIRCUMFERENCE;
              const dashGap = CIRCUMFERENCE - dashLen;
              const el = (
                <circle key={seg.category}
                  cx={CX} cy={CY} r={R}
                  fill="none" stroke={seg.color} strokeWidth={STROKE}
                  strokeDasharray={`${dashLen} ${dashGap}`}
                  strokeDashoffset={-offset}
                  transform={`rotate(-90 ${CX} ${CY})`}
                  strokeLinecap="butt" />
              );
              offset += dashLen;
              return el;
            })}
            {/* Center text */}
            <text x={CX} y={CY - 6} textAnchor="middle" className="fill-foreground text-xs font-semibold">
              {active.length}
            </text>
            <text x={CX} y={CY + 10} textAnchor="middle" className="fill-muted text-[9px]">
              services
            </text>
          </svg>
        </div>

        {/* Legend */}
        <div className="flex-1 grid grid-cols-1 gap-1.5 min-w-0 w-full">
          {segments.map(seg => (
            <div key={seg.category} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: seg.color }} />
                <span className="text-foreground text-xs truncate">{seg.label}</span>
                <span className="text-muted text-[10px]">({seg.count})</span>
              </div>
              <span className="text-muted-foreground text-xs font-mono whitespace-nowrap">
                {hasAmounts
                  ? formatCurrency(seg.value, primaryCurrency) + "/mo"
                  : `${seg.count} sub${seg.count !== 1 ? "s" : ""}`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
