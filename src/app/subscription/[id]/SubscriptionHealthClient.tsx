"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Edit,
  ExternalLink,
  EyeOff,
  FileText,
} from "lucide-react";
import PriceHistoryChart from "@/components/dashboard/PriceHistoryChart";
import { formatCurrency } from "@/lib/currencies";
import { findGuide } from "@/data/cancellation-guides";
import { formatDarkPatternType } from "@/lib/dark-patterns";
import type { SubscriptionHealthReport, HealthInsight } from "@/types/health";
import type { DetectedSubscription } from "@/lib/subscription-matcher";
import { getAllSubscriptions } from "@/lib/subscription-db";
import { getAllEmails, getHealthReport } from "@/lib/email-db";

interface RelatedEmail {
  id: string;
  subject?: string | null;
  from?: string | null;
  date?: string | null;
}

function severityStyle(severity: HealthInsight["severity"]) {
  switch (severity) {
    case "danger":
      return "border-rose-500/40 bg-rose-500/10 text-rose-100";
    case "warning":
      return "border-amber-500/40 bg-amber-500/10 text-amber-100";
    default:
      return "border-slate-700 bg-slate-800/60 text-slate-200";
  }
}

export default function SubscriptionHealthClient() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [subscription, setSubscription] = useState<DetectedSubscription | null>(
    null,
  );
  const [report, setReport] = useState<SubscriptionHealthReport | null>(null);
  const [relatedEmails, setRelatedEmails] = useState<RelatedEmail[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const id = params?.id;
      if (!id) {
        setLoading(false);
        return;
      }

      try {
        const [subs, emails, health] = await Promise.all([
          getAllSubscriptions(),
          getAllEmails(),
          getHealthReport(id),
        ]);

        const sub = subs.find((s) => s.id === id) || null;
        if (!mounted) return;
        setSubscription(sub ?? null);
        setReport(health ?? null);

        if (sub) {
          const domain = (sub.senderDomain || "").toLowerCase();
          const filtered = emails
            .filter((e) => (e.from || "").toLowerCase().includes(domain))
            .map((e) => ({
              id: e.id,
              subject: e.subject,
              from: e.from,
              date: e.date,
            }));
          setRelatedEmails(filtered);
        }
      } catch (err) {
        console.error("Failed to load health report", err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [params?.id]);

  const guide = useMemo(
    () => (subscription?.serviceId ? findGuide(subscription.serviceId) : null),
    [subscription?.serviceId],
  );

  if (loading) {
    return (
      <div className="min-h-screen px-4 pb-16 pt-20 sm:px-6 lg:px-8 text-slate-100">
        <div className="mx-auto max-w-4xl text-center text-sm text-slate-300">
          Loading report...
        </div>
      </div>
    );
  }

  if (!subscription) {
    return (
      <div className="min-h-screen px-4 pb-16 pt-20 sm:px-6 lg:px-8 text-slate-100">
        <div className="mx-auto max-w-4xl rounded-xl border border-slate-800 bg-slate-950/70 p-6 text-center">
          <p className="text-lg font-semibold text-slate-100">
            Subscription not found
          </p>
          <p className="text-slate-400 mt-2 text-sm">
            We couldn&apos;t find this subscription in your local data.
          </p>
          <Link
            href="/dashboard"
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-slate-100 hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const ratingColors = {
    good: "#22C55E",
    fair: "#EAB308",
    poor: "#F97316",
    critical: "#EF4444",
  } as const;

  const overallColor = ratingColors[report?.overallRating || "fair"];
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const score = Math.round(report?.overallScore ?? 0);
  const offset =
    circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  const metrics = [
    { label: "Usage", value: report?.usageScore ?? 0 },
    { label: "Value", value: report?.valueScore ?? 0 },
    { label: "Freedom", value: report?.freedomScore ?? 0 },
    { label: "Transpar.", value: report?.transparencyScore ?? 0 },
  ];

  const insights = report?.insights ?? [];

  return (
    <div className="min-h-screen px-4 pb-16 pt-20 sm:px-6 lg:px-8 text-slate-100">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center gap-3 text-sm text-slate-300">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-800/70 px-3 py-1.5 text-slate-200 hover:bg-slate-700"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 shadow">
          <div className="mb-1 text-2xl font-bold text-slate-50">
            {subscription.serviceName}
          </div>
          <div className="text-sm text-slate-300 flex flex-wrap gap-2">
            <span>{subscription.category}</span>
            <span>·</span>
            <span className="capitalize">{subscription.status}</span>
            <span>·</span>
            <span>
              {formatCurrency(
                subscription.detectedAmount ?? 0,
                subscription.detectedCurrency || "USD",
              )}
              {subscription.billingFrequency === "yearly"
                ? "/yr"
                : subscription.billingFrequency === "weekly"
                  ? "/wk"
                  : "/mo"}
            </span>
          </div>
        </div>

        {/* Health Score */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 shadow">
          <div className="mb-3 text-sm font-semibold text-slate-200">
            Health Score
          </div>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="flex items-center justify-center">
              <svg width="160" height="160" className="text-slate-100">
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#1f2937"
                  strokeWidth="10"
                />
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={overallColor}
                  strokeWidth="10"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  strokeLinecap="round"
                  transform="rotate(-90 80 80)"
                />
                <text
                  x="80"
                  y="80"
                  dy="0.35em"
                  textAnchor="middle"
                  className="text-3xl font-bold fill-current"
                >
                  {score}
                </text>
              </svg>
            </div>
            <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
              {metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg border border-slate-800 bg-slate-900/60 px-3 py-2 text-center"
                >
                  <div className="text-xs text-slate-400">{m.label}</div>
                  <div className="text-xl font-semibold text-slate-100">
                    {Math.round(m.value)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Price History */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 shadow">
          <div className="mb-3 text-sm font-semibold text-slate-200">
            Price History
          </div>
          {report?.priceCreep ? (
            <PriceHistoryChart
              priceHistory={report.priceCreep.priceHistory}
              currency={
                report.priceCreep.currency ||
                subscription.detectedCurrency ||
                "USD"
              }
              increaseEvents={report.priceCreep.increaseEvents}
            />
          ) : (
            <div className="text-sm text-slate-400">No price data.</div>
          )}
        </section>

        {/* Usage Analysis */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 shadow">
          <div className="mb-3 text-sm font-semibold text-slate-200">
            Usage Analysis
          </div>
          {report?.zombie ? (
            <div className="grid grid-cols-2 gap-3 text-sm text-slate-200 sm:grid-cols-4">
              <div className="rounded-lg bg-slate-900/60 px-3 py-2">
                <div className="text-xs text-slate-400">Zombie score</div>
                <div className="font-semibold">
                  {Math.round(report.zombie.zombieScore)}/100
                </div>
              </div>
              <div className="rounded-lg bg-slate-900/60 px-3 py-2">
                <div className="text-xs text-slate-400">Last engagement</div>
                <div className="font-semibold">
                  {report.zombie.lastEngagementDate
                    ? new Date(
                        report.zombie.lastEngagementDate,
                      ).toLocaleDateString()
                    : "Unknown"}
                </div>
              </div>
              <div className="rounded-lg bg-slate-900/60 px-3 py-2">
                <div className="text-xs text-slate-400">Billing emails</div>
                <div className="font-semibold">
                  {report.zombie.billingEmails}
                </div>
              </div>
              <div className="rounded-lg bg-slate-900/60 px-3 py-2">
                <div className="text-xs text-slate-400">Engagement emails</div>
                <div className="font-semibold">
                  {report.zombie.engagementEmails}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-sm text-slate-400">No usage data.</div>
          )}
        </section>

        {/* Insights */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 shadow">
          <div className="mb-3 text-sm font-semibold text-slate-200">
            Insights
          </div>
          {insights.length === 0 ? (
            <div className="text-sm text-slate-400">
              No insights for this subscription.
            </div>
          ) : (
            <div className="space-y-2">
              {insights.map((ins, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg border px-3 py-2 text-sm ${severityStyle(ins.severity)}`}
                >
                  <div className="font-semibold text-slate-100">
                    {ins.title}
                  </div>
                  <div className="text-slate-200 text-xs leading-snug">
                    {ins.description}
                  </div>
                  {ins.actionLabel && (
                    <div className="mt-1 text-xs">
                      {ins.actionUrl ? (
                        <Link
                          href={ins.actionUrl}
                          className="inline-flex items-center gap-1 font-semibold text-blue-300 hover:text-blue-200"
                        >
                          {ins.actionLabel} <ArrowRight className="h-3 w-3" />
                        </Link>
                      ) : (
                        <span className="text-blue-300">{ins.actionLabel}</span>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Dark Patterns */}
        {guide && (
          <section className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 shadow">
            <div className="mb-3 text-sm font-semibold text-slate-200">
              Dark Patterns
            </div>
            {guide.darkPatterns.length === 0 ? (
              <div className="text-sm text-slate-400">
                No dark patterns reported.
              </div>
            ) : (
              <div className="space-y-2 text-sm text-slate-100">
                {guide.darkPatterns.map((p, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2"
                  >
                    <div className="font-semibold">
                      {formatDarkPatternType(p.type)}
                    </div>
                    <div className="text-xs text-amber-100">
                      {p.description}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-3">
              <Link
                href={`/guides/${subscription.serviceId}`}
                className="inline-flex items-center gap-1 text-sm font-semibold text-blue-300 hover:text-blue-200"
              >
                View full cancellation guide <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </section>
        )}

        {/* Related Emails */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 shadow">
          <div className="mb-3 text-sm font-semibold text-slate-200">
            Related Emails ({relatedEmails.length})
          </div>
          {relatedEmails.length === 0 ? (
            <div className="text-sm text-slate-400">
              No related emails found.
            </div>
          ) : (
            <div className="max-h-64 overflow-auto space-y-2 text-sm text-slate-200">
              {relatedEmails.map((e) => (
                <div
                  key={e.id}
                  className="rounded border border-slate-800 bg-slate-900/60 px-3 py-2"
                >
                  <div className="font-semibold text-slate-100">
                    {e.subject || "No subject"}
                  </div>
                  <div className="text-xs text-slate-400">
                    {e.from || "Unknown sender"} ·{" "}
                    {e.date
                      ? new Date(e.date).toLocaleDateString()
                      : "Unknown date"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Actions */}
        <section className="rounded-2xl border border-slate-800 bg-slate-950/70 p-5 shadow">
          <div className="mb-3 text-sm font-semibold text-slate-200">
            Actions
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            {subscription.cancellationUrl && (
              <a
                href={subscription.cancellationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 font-semibold text-white shadow hover:bg-rose-500"
              >
                <ExternalLink className="h-4 w-4" /> Cancel This Subscription
              </a>
            )}
            {subscription.serviceId && (
              <Link
                href={`/guides/${subscription.serviceId}`}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 font-semibold text-slate-100 hover:bg-slate-700"
              >
                <FileText className="h-4 w-4" /> View Cancellation Guide
              </Link>
            )}
            <button
              onClick={() => router.push(`/dashboard?edit=${subscription.id}`)}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 font-semibold text-slate-100 hover:bg-slate-700"
            >
              <Edit className="h-4 w-4" /> Edit Subscription Details
            </button>
            <button
              onClick={() => router.push(`/dashboard?hide=${subscription.id}`)}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 font-semibold text-slate-100 hover:bg-slate-700"
            >
              <EyeOff className="h-4 w-4" /> Mark as Not a Subscription
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
