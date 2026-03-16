"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { getAllEmails, getEmailCount } from "@/lib/email-db";
import type { EmailMessage } from "@/lib/gmail-api";

const PAGE_SIZE = 50;

type SortMode = "date-desc" | "date-asc" | "sender";

interface EmailListProps {
  refreshKey: number; // increment to force re-fetch from IndexedDB
}

export default function EmailList({ refreshKey }: EmailListProps) {
  const [emails, setEmails] = useState<EmailMessage[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("date-desc");
  const [groupBySender, setGroupBySender] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [displayCount, setDisplayCount] = useState(PAGE_SIZE);

  // Load emails from IndexedDB
  useEffect(() => {
    setLoading(true);
    Promise.all([getAllEmails(), getEmailCount()])
      .then(([allEmails, count]) => {
        setEmails(allEmails);
        setTotalCount(count);
        setDisplayCount(PAGE_SIZE);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [refreshKey]);

  // Filter & sort
  const processedEmails = useMemo(() => {
    let filtered = emails;

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (e) =>
          e.subject.toLowerCase().includes(q) ||
          e.from.toLowerCase().includes(q) ||
          e.fromName.toLowerCase().includes(q) ||
          e.snippet.toLowerCase().includes(q)
      );
    }

    // Sort
    const sorted = [...filtered];
    switch (sortMode) {
      case "date-desc":
        sorted.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        break;
      case "date-asc":
        sorted.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        break;
      case "sender":
        sorted.sort((a, b) => a.from.localeCompare(b.from));
        break;
    }

    return sorted;
  }, [emails, searchQuery, sortMode]);

  // Group by sender domain
  const senderGroups = useMemo(() => {
    if (!groupBySender) return null;

    const groups = new Map<string, { emails: EmailMessage[]; domain: string }>();
    for (const email of processedEmails) {
      const domain = email.from.split("@")[1] || email.from;
      if (!groups.has(domain)) {
        groups.set(domain, { emails: [], domain });
      }
      groups.get(domain)!.emails.push(email);
    }

    // Sort by count descending
    return Array.from(groups.values()).sort((a, b) => b.emails.length - a.emails.length);
  }, [processedEmails, groupBySender]);

  const visibleEmails = useMemo(
    () => processedEmails.slice(0, displayCount),
    [processedEmails, displayCount]
  );

  const loadMore = useCallback(() => {
    setDisplayCount((prev) => prev + PAGE_SIZE);
  }, []);

  const toggleExpand = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  const formatDate = (iso: string): string => {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return iso;
    }
  };

  if (loading) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center">
        <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-muted-foreground text-sm">Loading emails...</p>
      </div>
    );
  }

  if (totalCount === 0) return null;

  return (
    <div className="space-y-4">
      {/* ── Toolbar ──────────────────────────────── */}
      <div className="glass-card rounded-2xl p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 w-full">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search by subject, sender..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setDisplayCount(PAGE_SIZE);
              }}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-white/5 border border-border text-foreground placeholder:text-muted text-sm focus:outline-none focus:border-accent/40 transition-colors"
              id="email-search"
            />
          </div>

          {/* Sort */}
          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm focus:outline-none focus:border-accent/40 cursor-pointer"
            id="email-sort"
          >
            <option value="date-desc">Newest first</option>
            <option value="date-asc">Oldest first</option>
            <option value="sender">By sender</option>
          </select>

          {/* Group toggle */}
          <button
            onClick={() => setGroupBySender((prev) => !prev)}
            className={`px-3 py-2 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
              groupBySender
                ? "bg-accent/10 border-accent/30 text-accent"
                : "bg-white/5 border-border text-muted-foreground hover:text-foreground"
            }`}
            id="group-toggle"
          >
            Group by sender
          </button>
        </div>

        {/* Count */}
        <p className="text-muted text-xs mt-3">
          Showing {Math.min(displayCount, processedEmails.length)} of{" "}
          {processedEmails.length} emails
          {searchQuery && ` (filtered from ${totalCount} total)`}
        </p>
      </div>

      {/* ── Grouped View ─────────────────────────── */}
      {groupBySender && senderGroups && (
        <div className="space-y-2">
          {senderGroups.map((group) => (
            <div key={group.domain} className="glass-card rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-foreground font-medium text-sm">
                  {group.domain}
                </span>
                <span className="text-muted text-xs px-2 py-0.5 rounded-full bg-white/5">
                  {group.emails.length} email{group.emails.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="space-y-1">
                {group.emails.slice(0, 3).map((email) => (
                  <p key={email.id} className="text-muted-foreground text-xs truncate">
                    {email.subject} — {formatDate(email.date)}
                  </p>
                ))}
                {group.emails.length > 3 && (
                  <p className="text-muted text-xs">
                    +{group.emails.length - 3} more
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── List View ────────────────────────────── */}
      {!groupBySender && (
        <>
          <div className="space-y-2">
            {visibleEmails.map((email) => (
              <div key={email.id} className="glass-card rounded-xl overflow-hidden">
                <button
                  onClick={() => toggleExpand(email.id)}
                  className="w-full p-4 text-left cursor-pointer hover:bg-white/3 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      {/* Sender */}
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-foreground font-medium text-sm truncate">
                          {email.fromName || email.from}
                        </span>
                        {email.fromName && (
                          <span className="text-muted text-xs truncate hidden sm:inline">
                            &lt;{email.from}&gt;
                          </span>
                        )}
                      </div>
                      {/* Subject */}
                      <p className="text-muted-foreground text-sm truncate mb-1">
                        {email.subject}
                      </p>
                      {/* Snippet */}
                      <p className="text-muted text-xs truncate">
                        {email.snippet}
                      </p>
                    </div>
                    {/* Date */}
                    <span className="text-muted text-xs whitespace-nowrap shrink-0">
                      {formatDate(email.date)}
                    </span>
                  </div>
                </button>

                {/* Expanded body */}
                {expandedId === email.id && (
                  <div className="px-4 pb-4 border-t border-border">
                    <div className="mt-3 p-3 rounded-lg bg-white/3 max-h-64 overflow-y-auto">
                      <pre className="text-muted-foreground text-xs whitespace-pre-wrap font-sans leading-relaxed">
                        {email.bodyText || "(No text body available)"}
                      </pre>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted">
                      <span>ID: {email.id}</span>
                      <span>Size: {(email.sizeEstimate / 1024).toFixed(1)}KB</span>
                      <span>Labels: {email.labels.join(", ") || "none"}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Load More */}
          {displayCount < processedEmails.length && (
            <div className="text-center">
              <button
                onClick={loadMore}
                className="px-6 py-2 rounded-lg bg-white/5 border border-border text-muted-foreground hover:text-foreground hover:border-border-hover text-sm transition-colors cursor-pointer"
                id="load-more-btn"
              >
                Load More ({processedEmails.length - displayCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
