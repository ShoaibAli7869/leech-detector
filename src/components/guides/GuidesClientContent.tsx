"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  ArrowRight,
  Skull,
  Clock,
  Monitor,
  Smartphone,
  Phone,
  Mail,
  MessageSquare,
  Mailbox,
  AlertTriangle,
  Flag,
  Ghost,
  SortAsc,
  PlusCircle,
  SearchX,
  SlidersHorizontal,
} from "lucide-react";
import {
  CANCELLATION_GUIDES,
  type CancellationGuide,
} from "@/data/cancellation-guides";

type SortMode = "difficulty" | "alpha" | "dark-patterns" | "time";

const DIFF_LABEL: Record<number, { label: string; color: string; bg: string }> =
  {
    1: { label: "Easy", color: "text-green-500", bg: "bg-green-500/10" },
    2: { label: "Simple", color: "text-green-500", bg: "bg-green-500/10" },
    3: { label: "Moderate", color: "text-yellow-500", bg: "bg-yellow-500/10" },
    4: { label: "Hard", color: "text-orange-500", bg: "bg-orange-500/10" },
    5: { label: "Nightmare", color: "text-red-500", bg: "bg-red-500/10" },
  };

const METHOD_ICONS: Record<string, React.ElementType> = {
  web: Monitor,
  app: Smartphone,
  phone: Phone,
  email: Mail,
  chat: MessageSquare,
  mail: Mailbox,
};

function DifficultySkulls({ level, color }: { level: number; color: string }) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`Difficulty level ${level} of 5`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Skull
          key={i}
          className={`w-3.5 h-3.5 ${i < level ? color : "text-muted-foreground/20"}`}
        />
      ))}
    </div>
  );
}

function GuideCard({ guide }: { guide: CancellationGuide }) {
  const diff = DIFF_LABEL[guide.difficulty] || DIFF_LABEL[3];
  const topWarning = guide.warnings?.[0];
  const MethodIcon = METHOD_ICONS[guide.primaryMethod] || Monitor;

  return (
    <Link
      href={`/guides/${guide.serviceId}`}
      className={`group block relative overflow-hidden rounded-xl border border-border bg-card/50 p-5 hover:bg-card/80 hover:shadow-md transition-all duration-300`}
    >
      {/* Colored accent line on left */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1 ${diff.bg.replace("/10", "")}`}
      />

      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pl-3">
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mb-2">
            <h3 className="text-lg font-bold text-foreground group-hover:text-accent transition-colors">
              {guide.serviceName}
            </h3>
            <div
              className={`flex items-center gap-2 px-2 py-0.5 rounded-md ${diff.bg} ${diff.color} text-xs font-medium`}
            >
              <DifficultySkulls level={guide.difficulty} color={diff.color} />
              <span className="ml-1">{diff.label}</span>
            </div>
          </div>

          {/* Metadata */}
          <div className="flex items-center flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground mb-3">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>~{guide.estimatedMinutes} min</span>
            </div>
            <div className="flex items-center gap-1.5 capitalize">
              <MethodIcon className="w-3.5 h-3.5" />
              <span>{guide.primaryMethod}</span>
            </div>
          </div>

          {/* Warnings & Patterns */}
          <div className="space-y-1.5">
            {topWarning && (
              <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                <AlertTriangle className="w-3.5 h-3.5 text-orange-400 shrink-0 mt-0.5" />
                <span className="line-clamp-1">{topWarning}</span>
              </div>
            )}
            {guide.darkPatterns.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs font-medium text-red-400">
                <Flag className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {guide.darkPatterns.length} dark pattern
                  {guide.darkPatterns.length !== 1 ? "s" : ""} detected
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Action Icon */}
        <div className="hidden sm:flex items-center justify-center w-8 h-8 rounded-full bg-accent/10 text-accent opacity-0 group-hover:opacity-100 transition-all transform group-hover:translate-x-1">
          <ArrowRight className="w-4 h-4" />
        </div>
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
      list = list.filter(
        (g) =>
          g.serviceName.toLowerCase().includes(q) || g.serviceId.includes(q),
      );
    }
    if (diffFilter !== null) {
      if (diffFilter === 1) list = list.filter((g) => g.difficulty <= 2);
      else if (diffFilter === 3) list = list.filter((g) => g.difficulty === 3);
      else list = list.filter((g) => g.difficulty >= 4);
    }
    switch (sortMode) {
      case "difficulty":
        list.sort(
          (a, b) =>
            b.difficulty - a.difficulty ||
            b.darkPatterns.length - a.darkPatterns.length,
        );
        break;
      case "alpha":
        list.sort((a, b) => a.serviceName.localeCompare(b.serviceName));
        break;
      case "dark-patterns":
        list.sort((a, b) => b.darkPatterns.length - a.darkPatterns.length);
        break;
      case "time":
        list.sort((a, b) => b.estimatedMinutes - a.estimatedMinutes);
        break;
    }
    return list;
  }, [search, diffFilter, sortMode]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Search Bar */}
      <div className="relative mb-6">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50">
          <Search className="w-5 h-5" />
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search for a service (e.g. Netflix, Gym, Adobe)..."
          className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-card border border-border text-foreground placeholder:text-muted-foreground/50 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/40 transition-all"
        />
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        {/* Filter */}
        <div className="flex items-center gap-3 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground shrink-0">
            <Filter className="w-3.5 h-3.5" />
            <span>Difficulty:</span>
          </div>
          <div className="flex items-center gap-1.5">
            {[
              { val: null, label: "All" },
              { val: 1, label: "Easy" },
              { val: 3, label: "Moderate" },
              { val: 5, label: "Hard" },
            ].map((opt) => (
              <button
                key={String(opt.val)}
                onClick={() => setDiffFilter(opt.val)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer whitespace-nowrap ${
                  diffFilter === opt.val
                    ? "bg-accent/10 border-accent/20 text-accent shadow-sm"
                    : "bg-card border-border text-muted-foreground hover:text-foreground hover:bg-accent/5"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-3 sm:justify-end">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground shrink-0">
            <SortAsc className="w-3.5 h-3.5" />
            <span>Sort by:</span>
          </div>
          <div className="relative">
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="appearance-none pl-3 pr-8 py-1.5 rounded-lg bg-card border border-border text-foreground text-xs font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-accent/30 hover:bg-accent/5 transition-colors"
            >
              <option value="difficulty">Difficulty (Hardest)</option>
              <option value="alpha">Name (A-Z)</option>
              <option value="dark-patterns">Dark Patterns (Most)</option>
              <option value="time">Time (Longest)</option>
            </select>
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
              <SlidersHorizontal className="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {filtered.length} Guide{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filtered.map((g) => (
          <GuideCard key={g.serviceId} guide={g} />
        ))}
      </div>

      {/* Empty State */}
      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed border-border/50 rounded-2xl bg-card/20">
          <div className="p-4 rounded-full bg-muted/50 mb-4">
            <SearchX className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">
            No guides found
          </h3>
          <p className="text-muted-foreground text-sm max-w-sm">
            We couldn&apos;t find any guides matching &quot;{search}&quot;. Try
            adjusting your filters or search terms.
          </p>
          <button
            onClick={() => {
              setSearch("");
              setDiffFilter(null);
            }}
            className="mt-6 text-xs text-accent hover:underline font-medium"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Footer CTAs */}
      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all hover:shadow-md">
          <div className="relative z-10 flex flex-col items-start gap-4">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
              <PlusCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground mb-1">
                Missing a service?
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Let us know which subscription is giving you trouble.
              </p>
              <a
                href="mailto:leech-detector@example.com?subject=Guide%20Request"
                className="inline-flex items-center gap-2 text-xs font-bold text-blue-500 hover:text-blue-400 transition-colors uppercase tracking-wide"
              >
                Request a guide <ArrowRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 transition-all hover:shadow-md">
          <div className="relative z-10 flex flex-col items-start gap-4">
            <div className="p-2 rounded-lg bg-orange-500/10 text-orange-500">
              <Ghost className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground mb-1">
                Find hidden subs
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Scan your email to find every subscription you pay for.
              </p>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 text-xs font-bold text-orange-500 hover:text-orange-400 transition-colors uppercase tracking-wide"
              >
                Go to Dashboard <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
