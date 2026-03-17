"use client";

import React, { useMemo } from "react";
import { formatCurrency } from "@/lib/currencies";

interface PricePoint {
  amount: number;
  currency: string;
  date: string;
  sourceEmailId: string;
  confidence: "high" | "medium" | "low";
}

interface PriceIncreaseEvent {
  fromAmount: number;
  toAmount: number;
  date: string;
  increasePercent: number;
  sourceEmailId: string;
}

interface PriceHistoryChartProps {
  priceHistory: PricePoint[];
  currency: string;
  increaseEvents: PriceIncreaseEvent[];
}

const PADDING = 40;
const HEIGHT = 200;
const INNER_HEIGHT = HEIGHT - PADDING * 2;

function parseDate(d: string): number {
  const ts = new Date(d).getTime();
  return Number.isFinite(ts) ? ts : 0;
}

function formatDateTick(d: Date): string {
  return d.toLocaleDateString(undefined, { month: "short", year: "2-digit" });
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

export default function PriceHistoryChart({
  priceHistory,
  currency,
  increaseEvents,
}: PriceHistoryChartProps) {
  const { points, minPrice, maxPrice, minDate, maxDate } = useMemo(() => {
    if (!priceHistory.length) {
      return {
        points: [] as Array<PricePoint & { ts: number }>,
        minPrice: 0,
        maxPrice: 0,
        minDate: 0,
        maxDate: 0,
      };
    }
    const pts = priceHistory
      .map((p) => ({ ...p, ts: parseDate(p.date) }))
      .filter((p) => Number.isFinite(p.ts))
      .sort((a, b) => a.ts - b.ts);

    const minPrice = Math.min(...pts.map((p) => p.amount));
    const maxPrice = Math.max(...pts.map((p) => p.amount));
    const minDate = pts[0]?.ts ?? 0;
    const maxDate = pts[pts.length - 1]?.ts ?? 0;
    return { points: pts, minPrice, maxPrice, minDate, maxDate };
  }, [priceHistory]);

  const priceRange =
    maxPrice === minPrice ? Math.max(1, maxPrice || 1) : maxPrice - minPrice;
  const dateRange = Math.max(1, maxDate - minDate);

  const width = 640;
  const innerWidth = width - PADDING * 2;

  const yScale = (amount: number) => {
    const paddedMin = minPrice - priceRange * 0.1;
    const paddedMax = maxPrice + priceRange * 0.1;
    const norm = (amount - paddedMin) / Math.max(1e-6, paddedMax - paddedMin);
    const y = PADDING + (1 - clamp(norm, 0, 1)) * INNER_HEIGHT;
    return y;
  };

  const xScale = (ts: number) => {
    const norm = (ts - minDate) / dateRange;
    return PADDING + clamp(norm, 0, 1) * innerWidth;
  };

  const totalIncrease =
    points.length >= 2
      ? points[points.length - 1].amount - points[0].amount
      : 0;
  const totalIncreasePct =
    points.length >= 2 && points[0].amount > 0
      ? ((points[points.length - 1].amount - points[0].amount) /
          points[0].amount) *
        100
      : 0;

  const ticks =
    points.length >= 2
      ? [
          points[0].ts,
          points[Math.floor(points.length / 2)].ts,
          points[points.length - 1].ts,
        ]
      : points.length === 1
        ? [points[0].ts]
        : [];

  const hasIncrease = totalIncrease > 0;

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-slate-100 shadow-sm">
      <div className="mb-3 flex items-center justify-between text-sm font-semibold text-slate-200">
        <span>📈 Price History</span>
      </div>

      {!points.length ? (
        <div className="py-8 text-center text-slate-400 text-sm">
          No price data available.
        </div>
      ) : (
        <div className="w-full overflow-hidden">
          <svg width="100%" viewBox={`0 0 ${width} ${HEIGHT}`} role="img">
            {/* Baseline axes (subtle) */}
            <line
              x1={PADDING}
              y1={HEIGHT - PADDING}
              x2={width - PADDING}
              y2={HEIGHT - PADDING}
              stroke="#334155"
              strokeWidth={1}
            />
            <line
              x1={PADDING}
              y1={PADDING}
              x2={PADDING}
              y2={HEIGHT - PADDING}
              stroke="#334155"
              strokeWidth={1}
            />

            {/* If single point, show flat line with label */}
            {points.length === 1 ? (
              <>
                <line
                  x1={PADDING}
                  y1={yScale(points[0].amount)}
                  x2={width - PADDING}
                  y2={yScale(points[0].amount)}
                  stroke="#64748b"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
                <circle
                  cx={xScale(points[0].ts)}
                  cy={yScale(points[0].amount)}
                  r={4}
                  fill="#22c55e"
                />
                <text
                  x={xScale(points[0].ts)}
                  y={yScale(points[0].amount) - 8}
                  textAnchor="middle"
                  className="text-xs fill-slate-200"
                >
                  Price stable
                </text>
              </>
            ) : (
              /* Step chart lines */
              points.map((pt, idx) => {
                if (idx === 0) return null;
                const prev = points[idx - 1];
                const xPrev = xScale(prev.ts);
                const xCurr = xScale(pt.ts);
                const yPrev = yScale(prev.amount);
                const yCurr = yScale(pt.amount);

                return (
                  <g key={`${prev.ts}-${pt.ts}-${idx}`}>
                    {/* horizontal segment at previous price until current x */}
                    <line
                      x1={xPrev}
                      y1={yPrev}
                      x2={xCurr}
                      y2={yPrev}
                      stroke="#22d3ee"
                      strokeWidth={3}
                    />
                    {/* vertical jump if price changed */}
                    {Math.abs(yCurr - yPrev) > 0.1 && (
                      <line
                        x1={xCurr}
                        y1={yPrev}
                        x2={xCurr}
                        y2={yCurr}
                        stroke="#22d3ee"
                        strokeWidth={3}
                      />
                    )}
                  </g>
                );
              })
            )}

            {/* Increase markers */}
            {increaseEvents.map((ev, idx) => {
              const ts = parseDate(ev.date);
              const y = yScale(ev.toAmount);
              const x = xScale(ts);
              const delta = ev.toAmount - ev.fromAmount;
              return (
                <g key={`${ev.sourceEmailId}-${idx}`}>
                  <circle cx={x} cy={y} r={5} fill="#ef4444" />
                  <text x={x + 8} y={y - 8} className="text-xs fill-rose-300">
                    +{formatCurrency(delta, currency)}
                  </text>
                </g>
              );
            })}

            {/* Price level dashed guides */}
            {points.length > 1 && (
              <>
                <line
                  x1={PADDING}
                  y1={yScale(points[0].amount)}
                  x2={width - PADDING}
                  y2={yScale(points[0].amount)}
                  stroke="#475569"
                  strokeWidth={1}
                  strokeDasharray="4 4"
                />
                <line
                  x1={PADDING}
                  y1={yScale(points[points.length - 1].amount)}
                  x2={width - PADDING}
                  y2={yScale(points[points.length - 1].amount)}
                  stroke="#475569"
                  strokeWidth={1}
                  strokeDasharray="4 4"
                />
              </>
            )}

            {/* Y labels (first/last) */}
            {points.length > 0 && (
              <>
                <text
                  x={PADDING - 8}
                  y={yScale(points[0].amount)}
                  textAnchor="end"
                  className="text-xs fill-slate-400"
                  dy="0.35em"
                >
                  {formatCurrency(points[0].amount, currency)}
                </text>
                {points.length > 1 && (
                  <text
                    x={PADDING - 8}
                    y={yScale(points[points.length - 1].amount)}
                    textAnchor="end"
                    className="text-xs fill-slate-400"
                    dy="0.35em"
                  >
                    {formatCurrency(points[points.length - 1].amount, currency)}
                  </text>
                )}
              </>
            )}

            {/* X ticks */}
            {ticks.map((ts, i) => (
              <g key={ts + i}>
                <line
                  x1={xScale(ts)}
                  y1={HEIGHT - PADDING}
                  x2={xScale(ts)}
                  y2={HEIGHT - PADDING + 6}
                  stroke="#475569"
                  strokeWidth={1}
                />
                <text
                  x={xScale(ts)}
                  y={HEIGHT - PADDING + 18}
                  textAnchor="middle"
                  className="text-xs fill-slate-400"
                >
                  {formatDateTick(new Date(ts))}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}

      {/* Summary */}
      <div className="mt-3 text-sm font-semibold">
        {hasIncrease ? (
          <span className="text-rose-400">
            Total increase: {formatCurrency(totalIncrease, currency)} (
            {Math.round(totalIncreasePct)}%)
          </span>
        ) : points.length ? (
          <span className="text-emerald-400">
            Price stable at {formatCurrency(points[0].amount, currency)}
          </span>
        ) : null}
      </div>
    </div>
  );
}
