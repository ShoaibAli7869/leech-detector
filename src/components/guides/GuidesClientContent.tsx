"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { CANCELLATION_GUIDES, type CancellationGuide } from "@/data/cancellation-guides";
import { CATEGORY_CONFIG, type ServiceCategory } from "@/data/known-services";

type SortMode = "difficulty" | "alpha" | "dark-patterns" | "time";

const DIFF_LABEL: Record<number, { label: string; color: string }> = {
  1: { label: "Easy", color: "text-green-400" },
  2: { label: "Simple", color: "text-green-400" },
  3: { label: "Moderate", color: "text-yellow-400" },
  4: { label: "Hard", color: "text-orange-400" },
  5: { label: "Nightmare", color: "text-red-400" },
};

const METHOD_EMOJI: Record<string, string> = {
  web: "🖥️ Web", app: "📱 App", phone: "📞 Phone",
  email: "📧 Email", chat: "💬 Chat", mail: "📮 Mail",
};

function skulls(d: number) { return "💀".repeat(d); }

function GuideCard({ guide }: { guide: CancellationGuide }) {
  const diff = DIFF_LABEL[guide.difficulty];
  const topWarning = guide.warnings[0];

  return (
    <Link href={`/guides/${guide.serviceId}`}
      className="block glass-card rounded-2xl p-5 hover:bg-white/[0.04] hover:scale-[1.01] hover:shadow-lg/20 cursor-pointer transition-all group border-l-4"
      style={{
        borderLeftColor: guide.difficulty >= 4 ? "#f97316" : guide.difficulty === 3 ? "#eab308" : "#22c55e",
      }}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-sm tracking-wider">{skulls(guide.difficulty)}</span>
            <span className="text-foreground font-bold text-lg">{guide.serviceName}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
            <span className={`font-semibold ${diff.color}`}>{diff.label}</span>
            <span>·</span>
            <span>~{guide.estimatedMinutes} min</span>
            <span>·</span>
            <span>{METHOD_EMOJI[guide.primaryMethod] ?? guide.primaryMethod}</span>
          </div>
          {topWarning && (
            <p className="text-muted text-xs mt-2 line-clamp-1">{topWarning}</p>
          )}
          {guide.darkPatterns.length > 0 && (
            <p className="text-orange-400/80 text-xs mt-1 font-medium">
              🚩 {guide.darkPatterns.length} dark pattern{guide.darkPatterns.length !== 1 ? "s" : ""} detected
            </p>
          )}
        </div>
        <span className="text-muted-foreground group-hover:text-accent transition-colors text-sm shrink-0 mt-1">
          View Guide →
        </span>
      </div>
    </Link>
  );
}

export default function GuidesClientContent() {
  const [search, setSearch] = useState("");
  const [diffFilter, setDiffFilter] = useState<number | null>(null);
  const [sortMode, setSortMode] = useState<SortMode>("difficulty");

  const filtered = useMemo(() => {
    let list = [...CANCELLATION_GUIDES];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(g => g.serviceName.toLowerCase().includes(q) || g.serviceId.includes(q));
    }
    if (diffFilter !== null) {
      if (diffFilter === 1) list = list.filter(g => g.difficulty <= 2);
      else if (diffFilter === 3) list = list.filter(g => g.difficulty === 3);
      else list = list.filter(g => g.difficulty >= 4);
    }
    switch (sortMode) {
      case "difficulty": list.sort((a, b) => b.difficulty - a.difficulty || b.darkPatterns.length - a.darkPatterns.length); break;
      case "alpha": list.sort((a, b) => a.serviceName.localeCompare(b.serviceName)); break;
      case "dark-patterns": list.sort((a, b) => b.darkPatterns.length - a.darkPatterns.length); break;
      case "time": list.sort((a, b) => b.estimatedMinutes - a.estimatedMinutes); break;
    }
    return list;
  }, [search, diffFilter, sortMode]);

  return (
    <div>
      {/* Search */}
      <div className="relative mb-4">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search services..."
          className="w-full pl-12 pr-4 py-3 rounded-xl bg-white/5 border border-border text-foreground placeholder:text-muted text-sm focus:outline-none focus:border-accent/40" />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-muted-foreground text-xs font-medium">Difficulty:</span>
        {[
          { val: null, label: "All" },
          { val: 1, label: "Easy ●" },
          { val: 3, label: "Moderate ●●●" },
          { val: 5, label: "Hard ●●●●●" },
        ].map(opt => (
          <button key={String(opt.val)} onClick={() => setDiffFilter(opt.val)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              diffFilter === opt.val
                ? "bg-accent/15 border-accent/30 text-accent"
                : "bg-white/5 border-border text-muted-foreground hover:text-foreground"
            }`}>
            {opt.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 mb-6">
        <span className="text-muted-foreground text-xs font-medium">Sort:</span>
        <select value={sortMode} onChange={e => setSortMode(e.target.value as SortMode)}
          className="px-3 py-1.5 rounded-lg bg-white/5 border border-border text-foreground text-xs cursor-pointer focus:outline-none">
          <option value="difficulty">Difficulty (hardest first)</option>
          <option value="alpha">A → Z</option>
          <option value="dark-patterns">Most dark patterns</option>
          <option value="time">Longest first</option>
        </select>
        <span className="text-muted text-xs ml-auto">{filtered.length} guide{filtered.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Cards */}
      <div className="space-y-3">
        {filtered.map(g => <GuideCard key={g.serviceId} guide={g} />)}
      </div>

      {filtered.length === 0 && (
        <div className="glass-card rounded-2xl p-8 text-center">
          <p className="text-muted-foreground text-sm">No guides match your search.</p>
        </div>
      )}

      {/* Footer CTAs */}
      <div className="mt-10 space-y-4">
        <div className="glass-card rounded-2xl p-6 text-center">
          <p className="text-foreground font-semibold mb-2">Don&apos;t see your service?</p>
          <a href="mailto:leech-detector@example.com?subject=Guide%20Request"
            className="text-accent hover:underline text-sm">
            Request a guide →
          </a>
        </div>
        <div className="glass-card rounded-2xl p-6 text-center border border-accent/20">
          <p className="text-foreground font-semibold mb-2">Want to find ALL your subscriptions?</p>
          <Link href="/"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-semibold hover:brightness-110 transition-all">
            Scan Your Email Free →
          </Link>
        </div>
      </div>
    </div>
  );
}
