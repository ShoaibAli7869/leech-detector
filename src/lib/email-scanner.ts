/* ─── Email Scan Orchestrator ──────────────────────────
 * Runs search queries, deduplicates, batch-fetches,
 * stores in IndexedDB, and reports progress.
 * ──────────────────────────────────────────────────── */

import { searchEmails, getEmailsBatch, GmailApiError, type EmailMessage } from "./gmail-api";
import { storeEmails, saveLastScanInfo } from "./email-db";

/* ─── Types ──────────────────────────────────────────── */
export interface ScanProgress {
  phase: "searching" | "fetching" | "complete" | "error";
  currentQuery: string;
  queriesCompleted: number;
  totalQueries: number;
  emailsFound: number;
  emailsFetched: number;
  emailsTotal: number;
  errorMessage?: string;
}

export interface ScanResult {
  emails: EmailMessage[];
  scanDate: string;
  totalFound: number;
  scanDurationMs: number;
  skipped: number;
}

/* ─── Search Queries ─────────────────────────────────── */
const SEARCH_QUERIES = [
  {
    label: "Receipts & payments",
    query:
      'subject:(receipt OR invoice OR payment OR charged OR "payment confirmation") newer_than:1y -category:promotions',
  },
  {
    label: "Billing notifications",
    query:
      'subject:(billing OR "billing statement" OR "payment processed" OR "auto-pay" OR "automatic payment") newer_than:1y',
  },
  {
    label: "Subscription emails",
    query:
      'subject:(subscription OR "your plan" OR renewal OR "auto-renew" OR "recurring" OR "membership") newer_than:1y',
  },
  {
    label: "Trial notifications",
    query:
      'subject:("free trial" OR "trial ending" OR "trial expires" OR "trial started" OR "trial period") newer_than:1y',
  },
  {
    label: "Known billing senders",
    query:
      'from:(noreply OR no-reply OR billing@ OR receipt@ OR payments@ OR invoices@ OR "do-not-reply") subject:(charge OR amount OR plan OR renew) newer_than:1y',
  },
  {
    label: "App store receipts",
    query:
      'from:(apple.com OR google.com OR play.google.com) subject:(receipt OR subscription OR purchase OR "order confirmation") newer_than:1y',
  },
];

/* ─── Main Scan Function ─────────────────────────────── */

export async function scanForSubscriptions(
  accessToken: string,
  onProgress: (progress: ScanProgress) => void,
  signal?: AbortSignal
): Promise<ScanResult> {
  const startTime = performance.now();
  const allIds = new Set<string>();

  // Phase 1: Search
  for (let i = 0; i < SEARCH_QUERIES.length; i++) {
    // Check abort between queries
    if (signal?.aborted) {
      throw new Error("Scan cancelled");
    }

    const sq = SEARCH_QUERIES[i];

    onProgress({
      phase: "searching",
      currentQuery: sq.label,
      queriesCompleted: i,
      totalQueries: SEARCH_QUERIES.length,
      emailsFound: allIds.size,
      emailsFetched: 0,
      emailsTotal: 0,
    });

    try {
      const ids = await searchEmails(accessToken, sq.query);
      for (const id of ids) {
        allIds.add(id);
      }
    } catch (err) {
      // Re-throw auth/critical errors
      if (err instanceof GmailApiError && (err.status === 401 || err.status === 403)) {
        throw err;
      }
      // For other errors in a single query, log and continue
      console.warn(`Search query "${sq.label}" failed:`, err);
    }
  }

  onProgress({
    phase: "searching",
    currentQuery: "Search complete",
    queriesCompleted: SEARCH_QUERIES.length,
    totalQueries: SEARCH_QUERIES.length,
    emailsFound: allIds.size,
    emailsFetched: 0,
    emailsTotal: allIds.size,
  });

  if (allIds.size === 0) {
    const scanDate = new Date().toISOString();
    await saveLastScanInfo(scanDate, 0);
    onProgress({
      phase: "complete",
      currentQuery: "",
      queriesCompleted: SEARCH_QUERIES.length,
      totalQueries: SEARCH_QUERIES.length,
      emailsFound: 0,
      emailsFetched: 0,
      emailsTotal: 0,
    });
    return {
      emails: [],
      scanDate,
      totalFound: 0,
      scanDurationMs: performance.now() - startTime,
      skipped: 0,
    };
  }

  // Phase 2: Fetch
  const messageIds = Array.from(allIds);

  onProgress({
    phase: "fetching",
    currentQuery: "Downloading emails...",
    queriesCompleted: SEARCH_QUERIES.length,
    totalQueries: SEARCH_QUERIES.length,
    emailsFound: messageIds.length,
    emailsFetched: 0,
    emailsTotal: messageIds.length,
  });

  const { emails, skipped } = await getEmailsBatch(
    accessToken,
    messageIds,
    (fetched, total) => {
      onProgress({
        phase: "fetching",
        currentQuery: "Downloading emails...",
        queriesCompleted: SEARCH_QUERIES.length,
        totalQueries: SEARCH_QUERIES.length,
        emailsFound: messageIds.length,
        emailsFetched: fetched,
        emailsTotal: total,
      });
    },
    signal
  );

  // Store in IndexedDB (only if not aborted)
  if (!signal?.aborted) {
    await storeEmails(emails);

    const scanDate = new Date().toISOString();
    await saveLastScanInfo(scanDate, emails.length);

    const scanDurationMs = performance.now() - startTime;

    onProgress({
      phase: "complete",
      currentQuery: "",
      queriesCompleted: SEARCH_QUERIES.length,
      totalQueries: SEARCH_QUERIES.length,
      emailsFound: messageIds.length,
      emailsFetched: emails.length,
      emailsTotal: messageIds.length,
    });

    return {
      emails,
      scanDate,
      totalFound: emails.length,
      scanDurationMs,
      skipped,
    };
  }

  throw new Error("Scan cancelled");
}
