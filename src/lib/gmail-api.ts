/* ─── Gmail API Client ─────────────────────────────────
 * All calls go directly from browser → googleapis.com.
 * No backend proxy involved.
 * ──────────────────────────────────────────────────── */

const GMAIL_BASE = "https://gmail.googleapis.com/gmail/v1/users/me";

/* ─── Types ──────────────────────────────────────────── */
export interface EmailMessage {
  id: string;
  threadId: string;
  date: string;
  from: string;
  fromName: string;
  to: string;
  subject: string;
  snippet: string;
  bodyText: string;
  bodyHtml: string;
  labels: string[];
  headers: Record<string, string>;
  sizeEstimate: number;
}

/* ─── Helpers ────────────────────────────────────────── */

/** Decode base64url to UTF-8 string */
function decodeBase64Url(data: string): string {
  // base64url → standard base64
  const base64 = data.replace(/-/g, "+").replace(/_/g, "/");
  try {
    const binary = atob(base64);
    // Handle multi-byte chars via TextDecoder
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8").decode(bytes);
  } catch {
    return "";
  }
}

/**
 * Strip HTML tags and decode common entities to produce readable plain text.
 * Used as fallback when an email has no text/plain part.
 */
function stripHtmlToText(html: string): string {
  // Remove style and script blocks entirely
  let text = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "");
  text = text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "");

  // Replace block-level elements with newlines
  text = text.replace(/<\/(p|div|tr|li|h[1-6]|blockquote)>/gi, "\n");
  text = text.replace(/<br\s*\/?>/gi, "\n");
  text = text.replace(/<hr\s*\/?>/gi, "\n---\n");

  // Remove remaining tags
  text = text.replace(/<[^>]+>/g, "");

  // Decode common HTML entities
  text = text.replace(/&amp;/g, "&");
  text = text.replace(/&lt;/g, "<");
  text = text.replace(/&gt;/g, ">");
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/&#39;/g, "'");
  text = text.replace(/&nbsp;/g, " ");
  text = text.replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));

  // Collapse whitespace
  text = text.replace(/[ \t]+/g, " ");
  text = text.replace(/\n{3,}/g, "\n\n");

  return text.trim();
}

/** Parse "Display Name" <email@example.com> into { name, email } */
function parseFromHeader(raw: string): { name: string; email: string } {
  const match = raw.match(/^"?(.+?)"?\s*<(.+?)>$/);
  if (match) {
    return { name: match[1].trim().replace(/^"|"$/g, ""), email: match[2].trim() };
  }
  // Bare email
  return { name: "", email: raw.trim() };
}

/** Recursively find body parts in a Gmail payload */
interface GmailPayloadPart {
  mimeType?: string;
  body?: { data?: string; size?: number };
  parts?: GmailPayloadPart[];
}

function extractBodyParts(
  payload: GmailPayloadPart
): { text: string; html: string } {
  let text = "";
  let html = "";

  const recurse = (part: GmailPayloadPart) => {
    if (part.mimeType === "text/plain" && part.body?.data && !text) {
      text = decodeBase64Url(part.body.data);
    }
    if (part.mimeType === "text/html" && part.body?.data && !html) {
      html = decodeBase64Url(part.body.data);
    }
    if (part.parts) {
      for (const sub of part.parts) {
        recurse(sub);
      }
    }
  };

  // Check top-level body first (simple emails)
  if (payload.body?.data && payload.mimeType) {
    if (payload.mimeType === "text/plain") text = decodeBase64Url(payload.body.data);
    if (payload.mimeType === "text/html") html = decodeBase64Url(payload.body.data);
  }

  // Then recurse into parts (multipart emails)
  if (payload.parts) {
    for (const p of payload.parts) {
      recurse(p);
    }
  }

  // Fallback: if no text/plain part but HTML exists, strip HTML to create readable text
  if (!text && html) {
    text = stripHtmlToText(html);
  }

  return { text, html };
}

/* ─── API Error Handling ─────────────────────────────── */

export class GmailApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "GmailApiError";
  }
}

async function gmailFetch(
  url: string,
  accessToken: string,
  retries = 3
): Promise<Response> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    let res: Response;
    try {
      res = await fetch(url, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
    } catch {
      // Network error
      if (attempt === retries) {
        throw new GmailApiError(0, "Unable to reach Gmail. Check your internet connection.");
      }
      await new Promise((r) => setTimeout(r, 1000));
      continue;
    }

    if (res.ok) return res;

    if (res.status === 429 && attempt < retries) {
      // Rate limited — wait and retry
      await new Promise((r) => setTimeout(r, 1000 * attempt));
      continue;
    }

    if (res.status === 401) {
      throw new GmailApiError(401, "Your Gmail session has expired. Please reconnect.");
    }
    if (res.status === 403) {
      throw new GmailApiError(403, "Gmail access was revoked. Please reconnect your account.");
    }
    if (res.status === 429) {
      throw new GmailApiError(429, "Gmail is rate-limiting requests. Please wait a minute and try again.");
    }

    throw new GmailApiError(res.status, `Gmail API error: ${res.status}`);
  }

  throw new GmailApiError(0, "Unable to reach Gmail. Check your internet connection.");
}

/* ─── Public API ─────────────────────────────────────── */

/**
 * Search Gmail messages matching a query string.
 * Returns an array of message ID strings (NOT full messages).
 * Uses pagination to get all results, up to ~500 per query.
 */
export async function searchEmails(
  accessToken: string,
  query: string,
  maxResults = 500
): Promise<string[]> {
  const ids: string[] = [];
  let pageToken: string | undefined;

  while (ids.length < maxResults) {
    const url = new URL(`${GMAIL_BASE}/messages`);
    url.searchParams.set("q", query);
    url.searchParams.set("maxResults", String(Math.min(100, maxResults - ids.length)));
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const res = await gmailFetch(url.toString(), accessToken);
    const data = await res.json();

    if (data.messages) {
      for (const msg of data.messages as { id: string }[]) {
        ids.push(msg.id);
      }
    }

    if (data.nextPageToken && ids.length < maxResults) {
      pageToken = data.nextPageToken;
    } else {
      break;
    }
  }

  return ids;
}

/**
 * Fetch a single email by ID with full message content.
 */
export async function getEmail(
  accessToken: string,
  messageId: string
): Promise<EmailMessage> {
  const url = `${GMAIL_BASE}/messages/${messageId}?format=full`;
  const res = await gmailFetch(url, accessToken);
  const data = await res.json();

  // Parse headers
  const headersArr: { name: string; value: string }[] =
    data.payload?.headers ?? [];
  const headers: Record<string, string> = {};
  for (const h of headersArr) {
    headers[h.name.toLowerCase()] = h.value;
  }

  // Parse from
  const fromRaw = headers["from"] ?? "";
  const { name: fromName, email: fromEmail } = parseFromHeader(fromRaw);

  // Parse date
  let dateISO = "";
  try {
    dateISO = new Date(headers["date"] ?? "").toISOString();
  } catch {
    dateISO = new Date(parseInt(data.internalDate, 10)).toISOString();
  }

  // Extract body
  const { text, html } = extractBodyParts(data.payload ?? {});

  return {
    id: data.id,
    threadId: data.threadId,
    date: dateISO,
    from: fromEmail,
    fromName,
    to: headers["to"] ?? "",
    subject: headers["subject"] ?? "(no subject)",
    snippet: data.snippet ?? "",
    bodyText: text,
    bodyHtml: html,
    labels: data.labelIds ?? [],
    headers,
    sizeEstimate: data.sizeEstimate ?? 0,
  };
}

/**
 * Fetch a batch of emails by their IDs.
 * Fetches in parallel (concurrency limited) and reports progress.
 * Skips individual failures without aborting the whole batch.
 * Pass an AbortSignal to cancel mid-scan.
 */
export async function getEmailsBatch(
  accessToken: string,
  messageIds: string[],
  onProgress: (fetched: number, total: number) => void,
  signal?: AbortSignal
): Promise<{ emails: EmailMessage[]; skipped: number }> {
  const emails: EmailMessage[] = [];
  let fetched = 0;
  let skipped = 0;
  const total = messageIds.length;
  const CONCURRENCY = 5;

  // Process in chunks of CONCURRENCY
  for (let i = 0; i < messageIds.length; i += CONCURRENCY) {
    // Check for abort between batches
    if (signal?.aborted) {
      break;
    }

    const chunk = messageIds.slice(i, i + CONCURRENCY);
    const results = await Promise.allSettled(
      chunk.map((id) => getEmail(accessToken, id))
    );

    for (const result of results) {
      if (result.status === "fulfilled") {
        emails.push(result.value);
      } else {
        // Re-throw auth errors — don't skip those
        if (
          result.reason instanceof GmailApiError &&
          (result.reason.status === 401 || result.reason.status === 403)
        ) {
          throw result.reason;
        }
        skipped++;
        console.warn("Skipped email fetch:", result.reason);
      }
      fetched++;
      onProgress(fetched, total);
    }
  }

  return { emails, skipped };
}
