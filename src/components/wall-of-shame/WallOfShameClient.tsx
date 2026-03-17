"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Skull,
  Trophy,
  TrendingUp,
  BookOpen,
  Share2,
  Copy,
  Clock,
  AlertTriangle,
  Flag,
  DollarSign,
  Phone,
  Monitor,
  Smartphone,
  Mail,
  MessageSquare,
  ThumbsUp,
  Check,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import {
  CANCELLATION_GUIDES,
  calculateShameScore,
  type CancellationGuide,
} from "@/data/cancellation-guides";
import {
  formatDarkPatternType,
  getDarkPatternDescription,
  getSeverityEmoji,
  getSeverityColor,
  getAllDarkPatternTypes,
  type DarkPatternType,
} from "@/lib/dark-patterns";

const DIFF_LABEL: Record<number, string> = {
  1: "EASY",
  2: "SIMPLE",
  3: "MODERATE",
  4: "HARD",
  5: "NIGHTMARE",
};

const DIFF_COLOR: Record<number, string> = {
  1: "text-green-500",
  2: "text-green-500",
  3: "text-yellow-500",
  4: "text-orange-500",
  5: "text-red-500",
};

const METHOD_ICONS: Record<string, React.ElementType> = {
  web: Monitor,
  app: Smartphone,
  phone: Phone,
  email: Mail,
  chat: MessageSquare,
};

function DifficultySkulls({ level, color }: { level: number; color: string }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skull
          key={i}
          className={`w-3.5 h-3.5 ${
            i < level ? color : "text-muted-foreground/20"
          }`}
        />
      ))}
    </div>
  );
}

export default function WallOfShameClient() {
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const ranked = useMemo(
    () =>
      [...CANCELLATION_GUIDES].sort(
        (a, b) => calculateShameScore(b) - calculateShameScore(a),
      ),
    [],
  );

  const worst = ranked.slice(0, 10);
  const best = [...CANCELLATION_GUIDES]
    .filter((g) => g.difficulty <= 2 && g.darkPatterns.length === 0)
    .sort(
      (a, b) =>
        a.difficulty - b.difficulty || a.estimatedMinutes - b.estimatedMinutes,
    )
    .slice(0, 5);

  /* Stats */
  const stats = useMemo(() => {
    const guides = CANCELLATION_GUIDES;
    const avgTime = Math.round(
      guides.reduce((s, g) => s + g.estimatedMinutes, 0) / guides.length,
    );
    const withDp = guides.filter((g) => g.darkPatterns.length > 0).length;
    const pctDp = Math.round((withDp / guides.length) * 100);
    const phoneCount = guides.filter((g) => g.requiresPhoneCall).length;
    const feeCount = guides.filter((g) => g.hasEarlyTerminationFee).length;
    const dpCounts = new Map<string, number>();
    for (const g of guides) {
      for (const dp of g.darkPatterns) {
        dpCounts.set(dp.type, (dpCounts.get(dp.type) ?? 0) + 1);
      }
    }
    let mostCommon = "";
    let maxC = 0;
    for (const [type, count] of dpCounts) {
      if (count > maxC) {
        mostCommon = type;
        maxC = count;
      }
    }
    return {
      avgTime,
      pctDp,
      phoneCount,
      feeCount,
      mostCommon,
      mostCommonCount: maxC,
    };
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareText = encodeURIComponent(
    "These companies make it deliberately hard to cancel your subscription. Check the Wall of Shame 🏴",
  );
  const shareUrl =
    typeof window !== "undefined"
      ? encodeURIComponent(window.location.href)
      : "";

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* ──── Worst Offenders ──── */}
      <div className="mb-16">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-red-500/10 text-red-500">
            <Skull className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">
            Worst Offenders
          </h2>
        </div>

        <div className="space-y-4">
          {worst.map((guide, i) => {
            const MethodIcon = METHOD_ICONS[guide.primaryMethod] || Monitor;
            const diffColor = DIFF_COLOR[guide.difficulty];
            const borderColor =
              guide.difficulty >= 4
                ? "border-red-500/50"
                : guide.difficulty === 3
                  ? "border-yellow-500/50"
                  : "border-green-500/50";

            return (
              <div
                key={guide.serviceId}
                className={`group relative overflow-hidden rounded-xl border-l-4 ${borderColor} border-y border-r border-border bg-card/50 p-5 hover:bg-card/80 hover:shadow-md transition-all duration-300`}
              >
                <div className="flex flex-col md:flex-row items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    {/* Rank & Name */}
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl font-black text-muted-foreground/10 select-none">
                        #{i + 1}
                      </span>
                      <Link
                        href={`/guides/${guide.serviceId}`}
                        className="text-xl font-bold text-foreground hover:text-accent transition-colors"
                      >
                        {guide.serviceName}
                      </Link>
                    </div>

                    {/* Difficulty & Core Stats */}
                    <div className="flex items-center gap-4 text-sm flex-wrap mb-4">
                      <div className="flex items-center gap-2 px-2 py-1 rounded-md bg-background/50 border border-border/50">
                        <DifficultySkulls
                          level={guide.difficulty}
                          color={diffColor}
                        />
                        <span className={`font-bold text-xs ${diffColor}`}>
                          {DIFF_LABEL[guide.difficulty]}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{guide.estimatedMinutes} min</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-muted-foreground capitalize">
                        <MethodIcon className="w-3.5 h-3.5" />
                        <span>{guide.primaryMethod}</span>
                      </div>
                    </div>

                    {/* Flags & Warnings */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium">
                        {guide.darkPatterns.length > 0 && (
                          <span className="flex items-center gap-1 text-red-400">
                            <Flag className="w-3.5 h-3.5" />
                            {guide.darkPatterns.length} dark patterns
                          </span>
                        )}
                        {guide.hasEarlyTerminationFee && (
                          <span className="flex items-center gap-1 text-orange-400">
                            <DollarSign className="w-3.5 h-3.5" />
                            Hidden fees
                          </span>
                        )}
                        {guide.requiresPhoneCall && (
                          <span className="flex items-center gap-1 text-orange-400">
                            <Phone className="w-3.5 h-3.5" />
                            Phone call required
                          </span>
                        )}
                      </div>

                      {/* Dark Patterns List */}
                      <div className="flex flex-wrap gap-2">
                        {guide.darkPatterns.map((dp, j) => (
                          <div
                            key={j}
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-background/40 border border-border text-[10px] text-muted-foreground"
                          >
                            <span>{getSeverityEmoji(dp.severity)}</span>
                            <span className={getSeverityColor(dp.severity)}>
                              {formatDarkPatternType(dp.type)}
                            </span>
                          </div>
                        ))}
                      </div>

                      {guide.warnings[0] && (
                        <p className="flex items-start gap-1.5 text-xs text-muted-foreground italic mt-2">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-yellow-500/70" />
                          &ldquo;{guide.warnings[0]}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex md:flex-col items-center gap-2 shrink-0 w-full md:w-auto mt-4 md:mt-0">
                    <Link
                      href={`/guides/${guide.serviceId}`}
                      className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-accent/10 text-accent text-sm font-semibold hover:bg-accent/20 transition-colors w-full"
                    >
                      How to cancel
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ──── Hall of Fame ──── */}
      {best.length > 0 && (
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-green-500/10 text-green-500">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                Hall of Fame
              </h2>
              <p className="text-muted-foreground text-sm">
                Companies that make it easy to leave. Respect.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {best.map((guide) => (
              <div
                key={guide.serviceId}
                className="flex items-center justify-between p-4 rounded-xl border border-border bg-card/30 hover:bg-card/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-1.5 rounded-full bg-green-500/10 text-green-500">
                    <ThumbsUp className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-foreground font-semibold block">
                      {guide.serviceName}
                    </span>
                    <span className="text-muted-foreground text-xs">
                      ~{guide.estimatedMinutes} min • No dark patterns
                    </span>
                  </div>
                </div>
                <Link
                  href={`/guides/${guide.serviceId}`}
                  className="p-2 text-muted-foreground hover:text-accent transition-colors"
                  aria-label={`View ${guide.serviceName} guide`}
                >
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ──── Statistics ──── */}
      <div className="mb-16">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Statistics</h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            {
              label: "Avg. cancellation time",
              value: `${stats.avgTime} min`,
              icon: Clock,
            },
            {
              label: "Use dark patterns",
              value: `${stats.pctDp}%`,
              icon: Flag,
            },
            {
              label: "Require phone call",
              value: String(stats.phoneCount),
              icon: Phone,
            },
            {
              label: "Have hidden fees",
              value: String(stats.feeCount),
              icon: DollarSign,
            },
            {
              label: "Total guides",
              value: String(CANCELLATION_GUIDES.length),
              icon: BookOpen,
            },
            {
              label: "Most common pattern",
              value: stats.mostCommon
                ? formatDarkPatternType(stats.mostCommon as DarkPatternType)
                : "—",
              icon: AlertTriangle,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="flex flex-col items-center justify-center p-6 rounded-xl border border-border bg-card/50 text-center hover:bg-card/80 transition-colors"
            >
              <stat.icon className="w-6 h-6 text-accent mb-3 opacity-80" />
              <p className="text-foreground text-2xl font-bold mb-1">
                {stat.value}
              </p>
              <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ──── Dark Pattern Glossary ──── */}
      <div className="mb-16">
        <button
          onClick={() => setGlossaryOpen(!glossaryOpen)}
          className="group flex items-center gap-3 text-foreground font-bold text-xl mb-6 cursor-pointer hover:text-accent transition-colors w-full text-left"
        >
          <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500 group-hover:text-accent group-hover:bg-accent/10 transition-colors">
            <BookOpen className="w-6 h-6" />
          </div>
          <span className="flex-1">Dark Pattern Glossary</span>
          {glossaryOpen ? (
            <ChevronDown className="w-5 h-5 text-muted-foreground" />
          ) : (
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          )}
        </button>

        {glossaryOpen && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in slide-in-from-top-4 duration-300">
            {getAllDarkPatternTypes().map((type) => (
              <div
                key={type}
                className="p-4 rounded-xl border border-border bg-card/30"
              >
                <h3 className="text-foreground font-semibold text-sm mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-orange-400" />
                  {formatDarkPatternType(type)}
                </h3>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {getDarkPatternDescription(type)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ──── Share ──── */}
      <div className="rounded-2xl border border-border bg-card p-8 text-center mb-8 shadow-sm">
        <div className="inline-flex p-3 rounded-full bg-accent/10 text-accent mb-4">
          <Share2 className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-foreground mb-2">
          Spread the word
        </h3>
        <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
          Help others avoid subscription traps. Share the Wall of Shame with
          your friends.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-background border border-border text-sm font-medium text-foreground hover:bg-accent/5 hover:border-accent/30 transition-all cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-500" /> Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" /> Copy Link
              </>
            )}
          </button>
          <a
            href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-background border border-border text-sm font-medium text-foreground hover:bg-accent/5 hover:border-accent/30 transition-all"
          >
            <ExternalLink className="w-4 h-4" />
            Share on 𝕏
          </a>
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-background border border-border text-sm font-medium text-foreground hover:bg-accent/5 hover:border-accent/30 transition-all"
          >
            <ExternalLink className="w-4 h-4" />
            Share on LinkedIn
          </a>
        </div>
      </div>

      {/* ──── CTA ──── */}
      <div className="rounded-2xl border border-accent/20 bg-accent/5 p-8 text-center">
        <h3 className="text-lg font-bold text-foreground mb-2">
          Find Your Subscriptions
        </h3>
        <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
          Scan your email to discover every subscription you&apos;re paying for,
          even the hidden ones.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-bold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 hover:scale-105 transition-all"
        >
          Scan Your Email Free
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
