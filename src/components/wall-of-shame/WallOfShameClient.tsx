"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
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
} from "@/lib/dark-patterns";

function skulls(d: number) { return "💀".repeat(d); }

const DIFF_LABEL: Record<number, string> = {
  1: "EASY", 2: "SIMPLE", 3: "MODERATE", 4: "HARD", 5: "NIGHTMARE",
};
const DIFF_COLOR: Record<number, string> = {
  1: "text-green-400", 2: "text-green-400", 3: "text-yellow-400", 4: "text-orange-400", 5: "text-red-400",
};
const METHOD_EMOJI: Record<string, string> = {
  web: "🖥️ Web", app: "📱 App", phone: "📞 Phone", email: "📧 Email", chat: "💬 Chat",
};

export default function WallOfShameClient() {
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const ranked = useMemo(() =>
    [...CANCELLATION_GUIDES].sort((a, b) => calculateShameScore(b) - calculateShameScore(a)),
    []
  );

  const worst = ranked.slice(0, 10);
  const best = [...CANCELLATION_GUIDES]
    .filter(g => g.difficulty <= 2 && g.darkPatterns.length === 0)
    .sort((a, b) => a.difficulty - b.difficulty || a.estimatedMinutes - b.estimatedMinutes)
    .slice(0, 5);

  /* Stats */
  const stats = useMemo(() => {
    const guides = CANCELLATION_GUIDES;
    const avgTime = Math.round(guides.reduce((s, g) => s + g.estimatedMinutes, 0) / guides.length);
    const withDp = guides.filter(g => g.darkPatterns.length > 0).length;
    const pctDp = Math.round((withDp / guides.length) * 100);
    const phoneCount = guides.filter(g => g.requiresPhoneCall).length;
    const feeCount = guides.filter(g => g.hasEarlyTerminationFee).length;
    const dpCounts = new Map<string, number>();
    for (const g of guides) {
      for (const dp of g.darkPatterns) {
        dpCounts.set(dp.type, (dpCounts.get(dp.type) ?? 0) + 1);
      }
    }
    let mostCommon = "";
    let maxC = 0;
    for (const [type, count] of dpCounts) {
      if (count > maxC) { mostCommon = type; maxC = count; }
    }
    return { avgTime, pctDp, phoneCount, feeCount, mostCommon, mostCommonCount: maxC };
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareText = encodeURIComponent(
    "These companies make it deliberately hard to cancel your subscription. Check the Wall of Shame 🏴"
  );
  const shareUrl = typeof window !== "undefined" ? encodeURIComponent(window.location.href) : "";

  return (
    <div>
      {/* ──── Worst Offenders ──── */}
      <div className="mb-10">
        <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
          💀 Worst Offenders
        </h2>
        <div className="space-y-4">
          {worst.map((guide, i) => (
            <div key={guide.serviceId}
              className="glass-card rounded-2xl p-5 border-l-4"
              style={{ borderLeftColor: guide.difficulty >= 4 ? "#ef4444" : guide.difficulty === 3 ? "#eab308" : "#22c55e" }}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <span className="text-2xl font-black text-muted-foreground/30">#{i + 1}</span>
                    <span className="text-foreground font-bold text-xl">{guide.serviceName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm flex-wrap mb-3">
                    <span className="tracking-wider">{skulls(guide.difficulty)}</span>
                    <span className={`font-bold ${DIFF_COLOR[guide.difficulty]}`}>
                      Difficulty: {DIFF_LABEL[guide.difficulty]}
                    </span>
                    <span className="text-muted">·</span>
                    <span className="text-muted-foreground">⏱️ {guide.estimatedMinutes} min</span>
                    <span className="text-muted">·</span>
                    <span className="text-muted-foreground">{METHOD_EMOJI[guide.primaryMethod] ?? guide.primaryMethod}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-orange-400/80 font-medium mb-3">
                    <span>🚩 {guide.darkPatterns.length} dark pattern{guide.darkPatterns.length !== 1 ? "s" : ""}</span>
                    {guide.hasEarlyTerminationFee && <span>· 💸 Hidden fees!</span>}
                    {guide.requiresPhoneCall && <span>· 📞 Phone required</span>}
                  </div>
                  <div className="space-y-1 mb-3">
                    {guide.darkPatterns.map((dp, j) => (
                      <div key={j} className="flex items-center gap-2 text-xs">
                        <span>{getSeverityEmoji(dp.severity)}</span>
                        <span className={getSeverityColor(dp.severity)}>
                          {formatDarkPatternType(dp.type)} ({dp.severity})
                        </span>
                      </div>
                    ))}
                  </div>
                  {guide.warnings[0] && (
                    <p className="text-muted text-xs italic">&ldquo;{guide.warnings[0]}&rdquo;</p>
                  )}
                </div>
                <Link href={`/guides/${guide.serviceId}`}
                  className="text-accent text-sm shrink-0 hover:underline font-medium">
                  How to cancel →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ──── Hall of Fame ──── */}
      {best.length > 0 && (
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-foreground mb-2 flex items-center gap-2">
            🏆 Hall of Fame
          </h2>
          <p className="text-muted-foreground text-sm mb-6">These companies make it easy to leave. Respect.</p>
          <div className="glass-card rounded-2xl divide-y divide-border">
            {best.map(guide => (
              <div key={guide.serviceId} className="flex items-center justify-between p-4 gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-green-400 text-lg">✅</span>
                  <span className="text-foreground font-semibold">{guide.serviceName}</span>
                  <span className="text-muted text-xs hidden sm:inline">— ~{guide.estimatedMinutes} min, no dark patterns</span>
                </div>
                <Link href={`/guides/${guide.serviceId}`}
                  className="text-accent text-xs hover:underline shrink-0">
                  View →
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ──── Statistics ──── */}
      <div className="mb-10">
        <h2 className="text-xl font-bold text-foreground mb-4">📊 Statistics</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: "Avg. cancellation time", value: `${stats.avgTime} min` },
            { label: "Use dark patterns", value: `${stats.pctDp}%` },
            { label: "Require phone call", value: String(stats.phoneCount) },
            { label: "Have hidden fees", value: String(stats.feeCount) },
            { label: "Most common pattern", value: stats.mostCommon ? formatDarkPatternType(stats.mostCommon as any) : "—" },
            { label: "Total guides", value: String(CANCELLATION_GUIDES.length) },
          ].map(stat => (
            <div key={stat.label} className="glass-card rounded-xl p-4 text-center">
              <p className="text-foreground text-2xl font-bold">{stat.value}</p>
              <p className="text-muted text-xs mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ──── Dark Pattern Glossary ──── */}
      <div className="mb-10">
        <button onClick={() => setGlossaryOpen(!glossaryOpen)}
          className="flex items-center gap-2 text-foreground font-bold text-xl mb-4 cursor-pointer hover:text-accent transition-colors w-full text-left">
          <svg className={`w-5 h-5 transition-transform ${glossaryOpen ? "rotate-90" : ""}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          📖 Dark Pattern Glossary
        </button>
        {glossaryOpen && (
          <div className="space-y-3">
            {getAllDarkPatternTypes().map(type => (
              <div key={type} className="glass-card rounded-xl p-4">
                <h3 className="text-foreground font-semibold text-sm mb-1">{formatDarkPatternType(type)}</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">{getDarkPatternDescription(type)}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ──── Share ──── */}
      <div className="glass-card rounded-2xl p-6 text-center mb-8">
        <p className="text-foreground font-semibold mb-1">Think this is useful? Share it.</p>
        <p className="text-muted-foreground text-sm mb-4">Help people know what they&apos;re getting into.</p>
        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={handleCopy}
            className="px-4 py-2 rounded-lg bg-white/5 border border-border text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
            {copied ? "✓ Copied!" : "📋 Copy Link"}
          </button>
          <a href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
            target="_blank" rel="noopener noreferrer"
            className="px-4 py-2 rounded-lg bg-white/5 border border-border text-sm text-muted-foreground hover:text-foreground transition-colors">
            Share on 𝕏
          </a>
          <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
            target="_blank" rel="noopener noreferrer"
            className="px-4 py-2 rounded-lg bg-white/5 border border-border text-sm text-muted-foreground hover:text-foreground transition-colors">
            Share on LinkedIn
          </a>
        </div>
      </div>

      {/* ──── CTA ──── */}
      <div className="glass-card rounded-2xl p-6 text-center border border-accent/20">
        <p className="text-foreground font-semibold mb-2">Find Your Subscriptions</p>
        <p className="text-muted-foreground text-sm mb-4">Scan your email to discover every subscription you&apos;re paying for.</p>
        <Link href="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-semibold hover:brightness-110 transition-all">
          Scan Your Email Free →
        </Link>
      </div>
    </div>
  );
}
