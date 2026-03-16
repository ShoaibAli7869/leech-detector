"use client";

import { useState, useMemo } from "react";
import type { ClassifiedEmail } from "@/lib/email-classifier";
import type { DetectionStats } from "@/lib/subscription-matcher";

interface FilteredEmailsProps {
  promotionalEmails: ClassifiedEmail[];
  unmatchedEmails: ClassifiedEmail[];
  ignoredEmails: ClassifiedEmail[];
  stats: DetectionStats | null;
}

interface DomainGroup {
  domain: string;
  emails: ClassifiedEmail[];
}

function fmtDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch { return iso; }
}

function groupByDomain(emails: ClassifiedEmail[]): DomainGroup[] {
  const map = new Map<string, ClassifiedEmail[]>();
  for (const e of emails) {
    const d = e.from.split("@")[1] || e.from;
    if (!map.has(d)) map.set(d, []);
    map.get(d)!.push(e);
  }
  return Array.from(map.entries())
    .map(([domain, emails]) => ({ domain, emails }))
    .sort((a, b) => b.emails.length - a.emails.length);
}

function CollapsibleSection({
  title, emoji, count, description, children, defaultOpen = false,
}: {
  title: string; emoji: string; count: number; description: string;
  children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  if (count === 0) return null;

  return (
    <div className="mt-3">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-3 rounded-xl border border-border bg-white/[0.02] cursor-pointer hover:bg-white/[0.04] transition-colors">
        <div className="flex items-center gap-2">
          <span className="text-sm">{emoji}</span>
          <span className="text-foreground text-sm font-medium">{title}</span>
          <span className="text-muted text-xs px-2 py-0.5 rounded-full bg-white/5">{count}</span>
        </div>
        <svg className={`w-4 h-4 text-muted transition-transform ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="mt-1.5 space-y-1.5">
          <p className="text-muted text-xs px-3 py-2">{description}</p>
          {children}
        </div>
      )}
    </div>
  );
}

function DomainGroupList({ groups }: { groups: DomainGroup[] }) {
  const [expandedDomain, setExpandedDomain] = useState<string | null>(null);

  return (
    <div className="space-y-1">
      {groups.map(group => (
        <div key={group.domain} className="rounded-lg border border-border/50 overflow-hidden">
          <button onClick={() => setExpandedDomain(expandedDomain === group.domain ? null : group.domain)}
            className="w-full px-3 py-2 flex items-center justify-between cursor-pointer hover:bg-white/[0.03] transition-colors">
            <span className="text-foreground text-xs font-medium">{group.domain}</span>
            <span className="text-muted text-[10px] px-1.5 py-0.5 rounded bg-white/5">{group.emails.length}</span>
          </button>
          {expandedDomain === group.domain && (
            <div className="px-3 pb-2 border-t border-border/30 space-y-1">
              {group.emails
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 10)
                .map(email => (
                  <div key={email.id} className="py-1 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-muted-foreground text-[11px] truncate">{email.subject}</p>
                      <p className="text-muted text-[10px] truncate">{email.snippet}</p>
                    </div>
                    <span className="text-muted text-[10px] whitespace-nowrap shrink-0">{fmtDate(email.date)}</span>
                  </div>
                ))}
              {group.emails.length > 10 && (
                <p className="text-muted text-[10px]">+{group.emails.length - 10} more</p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function FilteredEmails({
  promotionalEmails, unmatchedEmails, ignoredEmails, stats,
}: FilteredEmailsProps) {
  const promoGroups = useMemo(() => groupByDomain(promotionalEmails), [promotionalEmails]);
  const unmatchedGroups = useMemo(() => groupByDomain(unmatchedEmails), [unmatchedEmails]);
  const ignoredGroups = useMemo(() => groupByDomain(ignoredEmails), [ignoredEmails]);

  const totalFiltered = promotionalEmails.length + unmatchedEmails.length + ignoredEmails.length;
  if (totalFiltered === 0 && !stats) return null;

  return (
    <div className="mt-8">
      {/* Stats bar */}
      {stats && (
        <div className="flex items-center gap-2 flex-wrap mb-3 text-[11px] text-muted">
          <span className="text-foreground font-medium text-xs">Scan breakdown:</span>
          <span>{stats.receipts} receipt{stats.receipts !== 1 ? "s" : ""}</span>·
          <span>{stats.promotional} promotional</span>·
          <span>{stats.trials} trial{stats.trials !== 1 ? "s" : ""}</span>·
          <span>{stats.cancellations} cancellation{stats.cancellations !== 1 ? "s" : ""}</span>·
          <span>{stats.newsletters + stats.irrelevant} ignored</span>
        </div>
      )}

      <CollapsibleSection
        title="Promotional Emails Filtered" emoji="📢"
        count={promotionalEmails.length}
        description="These are marketing emails (discount offers, upgrade pitches) — not active charges. If any of these IS a subscription, click into the domain group to review.">
        <DomainGroupList groups={promoGroups} />
      </CollapsibleSection>

      <CollapsibleSection
        title="Unmatched Emails" emoji="📭"
        count={unmatchedEmails.length}
        description="These emails matched subscription search filters but couldn't be identified as a specific service or pattern.">
        <DomainGroupList groups={unmatchedGroups} />
      </CollapsibleSection>

      <CollapsibleSection
        title="Ignored Emails" emoji="🗑️"
        count={ignoredEmails.length}
        description="These emails were filtered as unrelated to subscriptions (newsletters, account notifications, job alerts, etc).">
        <DomainGroupList groups={ignoredGroups} />
      </CollapsibleSection>
    </div>
  );
}
