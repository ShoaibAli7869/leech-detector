import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CANCELLATION_GUIDES, findGuide } from "@/data/cancellation-guides";
import {
  formatDarkPatternType,
  getDarkPatternDescription,
  getSeverityBg,
  getSeverityColor,
} from "@/lib/dark-patterns";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Flag,
  Info,
  Lightbulb,
  Link as LinkIcon,
  Mail,
  MessageCircle,
  Phone,
  Settings,
  Skull,
  Smartphone,
} from "lucide-react";

/* ─── Static params for build-time generation ─────── */

export function generateStaticParams() {
  return CANCELLATION_GUIDES.map((g) => ({ serviceId: g.serviceId }));
}

/* ─── Dynamic metadata ────────────────────────────── */

type PageProps = { params: Promise<{ serviceId: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { serviceId } = await params;
  const guide = findGuide(serviceId);
  if (!guide) return { title: "Guide Not Found | Leech Detector" };
  return {
    title: `How to Cancel ${guide.serviceName} — Step-by-Step Guide | Leech Detector`,
    description: `Cancel ${guide.serviceName} in ${guide.estimatedMinutes} min. Difficulty ${guide.difficulty}/5. ${guide.steps.length} steps. ${guide.darkPatterns.length} dark patterns exposed.`,
  };
}

/* ─── Helpers ─────────────────────────────────────── */

const DIFF_LABEL: Record<number, string> = {
  1: "Easy",
  2: "Simple",
  3: "Moderate",
  4: "Hard",
  5: "Nightmare",
};
const DIFF_COLOR: Record<number, string> = {
  1: "text-green-400",
  2: "text-green-400",
  3: "text-yellow-400",
  4: "text-orange-400",
  5: "text-red-400",
};
const METHOD_ICONS: Record<string, React.ElementType> = {
  web: ExternalLink,
  app: Smartphone,
  phone: Phone,
  email: Mail,
  chat: MessageCircle,
  mail: Mail,
};

const METHOD_LABELS: Record<string, string> = {
  web: "Cancel via Web",
  app: "Cancel via App",
  phone: "Cancel via Phone",
  email: "Cancel via Email",
  chat: "Cancel via Chat",
  mail: "Cancel via Mail",
};

/* ─── Page ────────────────────────────────────────── */

export default async function GuidePage({ params }: PageProps) {
  const { serviceId } = await params;
  const guide = findGuide(serviceId);
  if (!guide) notFound();

  const MethodIcon = METHOD_ICONS[guide.primaryMethod] ?? METHOD_ICONS.web;

  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Back */}
        <Link
          href="/guides"
          className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground text-sm mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          All Guides
        </Link>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
            How to Cancel {guide.serviceName}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <div className="flex gap-0.5">
              {Array.from({ length: guide.difficulty }).map((_, i) => (
                <Skull key={i} className="h-4 w-4 text-foreground/80" />
              ))}
            </div>
            <span className={`font-bold ${DIFF_COLOR[guide.difficulty]}`}>
              Difficulty: {guide.difficulty}/5 — {DIFF_LABEL[guide.difficulty]}
            </span>
            <span className="text-muted">·</span>
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Clock className="h-3.5 w-3.5" /> ~{guide.estimatedMinutes} min
            </span>
            <span className="text-muted">·</span>
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <MethodIcon className="h-3.5 w-3.5" />
              {METHOD_LABELS[guide.primaryMethod] ?? guide.primaryMethod}
            </span>
          </div>
        </div>

        {/* Quick actions */}
        <div className="glass-card rounded-2xl p-5 mb-6">
          <h2 className="text-foreground font-semibold text-sm mb-3 flex items-center gap-2">
            <LinkIcon className="h-4 w-4" /> Quick Actions
          </h2>
          <div className="flex flex-wrap gap-2">
            <a
              href={guide.cancellationUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-accent/10 text-accent text-sm font-medium hover:bg-accent/20 transition-colors"
            >
              <ExternalLink className="h-4 w-4" /> Go to Cancellation Page
            </a>
            <a
              href={guide.accountSettingsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-border text-muted-foreground text-sm hover:text-foreground transition-colors"
            >
              <Settings className="h-4 w-4" /> Go to Account Settings
            </a>
          </div>
          {guide.alternativeMethods.length > 0 && (
            <div className="mt-3 text-xs text-muted">
              <span className="font-medium text-muted-foreground">
                Alternative methods:{" "}
              </span>
              {guide.alternativeMethods.map((m, i) => (
                <span key={i}>
                  {i > 0 && " · "}
                  {m.details}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Warnings */}
        {guide.warnings.length > 0 && (
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 mb-6">
            <h2 className="text-amber-400 font-semibold text-sm mb-3 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> Before You Cancel
            </h2>
            <ul className="space-y-2">
              {guide.warnings.map((w, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-amber-200/80 text-sm"
                >
                  <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-amber-400" />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Steps */}
        <div className="mb-8">
          <h2 className="text-foreground font-bold text-lg mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5" /> Step-by-Step Guide
          </h2>
          <div className="space-y-3">
            {guide.steps.map((step) => (
              <div
                key={step.stepNumber}
                className="glass-card rounded-xl p-5 border-l-4 border-accent/30"
              >
                <div className="flex items-start gap-4">
                  <span className="text-2xl font-bold text-accent/60 shrink-0 w-8 text-right">
                    {step.stepNumber}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground text-sm leading-relaxed">
                      {step.instruction}
                    </p>
                    {step.url && (
                      <a
                        href={step.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-accent text-xs mt-2 hover:underline"
                      >
                        Open this page <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {step.warning && (
                      <div className="mt-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                        <p className="text-amber-200/80 text-xs flex items-start gap-1.5">
                          <AlertTriangle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                          {step.warning}
                        </p>
                      </div>
                    )}
                    {step.darkPattern && (
                      <div className="mt-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
                        <p className="text-red-300/80 text-xs flex items-start gap-1.5">
                          <Flag className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                          Dark pattern: {step.darkPattern}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dark patterns */}
        {guide.darkPatterns.length > 0 && (
          <div className="mb-8">
            <h2 className="text-foreground font-bold text-lg mb-4 flex items-center gap-2">
              <Flag className="h-5 w-5 text-red-500" /> Dark Patterns Used by{" "}
              {guide.serviceName}
            </h2>
            <div className="space-y-3">
              {guide.darkPatterns.map((dp, i) => (
                <div
                  key={i}
                  className={`rounded-xl p-4 border ${getSeverityBg(dp.severity)}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle
                      className={`h-4 w-4 ${getSeverityColor(dp.severity)}`}
                    />
                    <span
                      className={`font-semibold text-sm ${getSeverityColor(
                        dp.severity,
                      )}`}
                    >
                      {formatDarkPatternType(dp.type)}
                    </span>
                    <span className="text-muted text-[10px] uppercase tracking-wider">
                      ({dp.severity})
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm pl-6">
                    {dp.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tips */}
        {guide.tips.length > 0 && (
          <div className="glass-card rounded-2xl p-5 mb-6">
            <h2 className="text-foreground font-semibold text-sm mb-3 flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-yellow-400" /> Tips
            </h2>
            <ul className="space-y-2">
              {guide.tips.map((t, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-muted-foreground text-sm"
                >
                  <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-green-400" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* App Store note */}
        {guide.availableViaAppStore && guide.appStoreNote && (
          <div className="glass-card rounded-2xl p-5 mb-6">
            <h2 className="text-foreground font-semibold text-sm mb-3 flex items-center gap-2">
              <Smartphone className="h-4 w-4" /> Subscribed via App Store?
            </h2>
            <p className="text-muted-foreground text-sm mb-3">
              {guide.appStoreNote}
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href="https://apps.apple.com/account/subscriptions"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-lg bg-white/5 border border-border text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Apple Subscriptions
              </a>
              <a
                href="https://play.google.com/store/account/subscriptions"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-lg bg-white/5 border border-border text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Google Subscriptions
              </a>
            </div>
          </div>
        )}

        {/* After cancellation */}
        <div className="glass-card rounded-2xl p-5 mb-6">
          <h2 className="text-foreground font-semibold text-sm mb-3 flex items-center gap-2">
            <FileText className="h-4 w-4" /> After Cancellation
          </h2>
          <div className="space-y-2 text-sm">
            <p className="text-muted-foreground">
              <span className="text-foreground font-medium">Access: </span>
              {guide.afterCancellation}
            </p>
            <p className="text-muted-foreground">
              <span className="text-foreground font-medium">Data: </span>
              {guide.dataRetention}
            </p>
            <p className="text-muted-foreground">
              <span className="text-foreground font-medium">Refund: </span>
              {guide.refundPolicy}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-border pt-6 mt-8 space-y-4">
          <div className="flex items-center justify-between text-xs text-muted flex-wrap gap-2">
            <span>
              Last verified:{" "}
              {new Date(guide.lastVerified).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <a
              href="mailto:leech-detector@example.com?subject=Inaccuracy%20Report"
              className="text-accent hover:underline"
            >
              Report inaccuracy
            </a>
          </div>
          <p className="text-muted text-xs italic flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 inline" /> Cancellation processes
            change. If this guide is outdated, please let us know.
          </p>

          <div className="glass-card rounded-2xl p-6 text-center border border-accent/20 mt-6">
            <p className="text-foreground font-semibold mb-2">
              Want to find ALL your subscriptions?
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-semibold hover:brightness-110 transition-all"
            >
              Scan Your Email Free <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
