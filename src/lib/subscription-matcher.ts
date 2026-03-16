/* ─── Subscription Matching Engine ─────────────────────
 * Sprint 5: Better service names, confidence scoring,
 * classification-aware matching with pattern detection.
 * ──────────────────────────────────────────────────── */

import type { EmailMessage } from './gmail-api';
import {
  classifyEmails,
  type ClassifiedEmail,
} from './email-classifier';
import {
  KNOWN_SERVICES,
  type KnownService,
  type ServiceCategory,
} from '@/data/known-services';

/* ─── Types ──────────────────────────────────────────── */

export interface DetectedSubscription {
  id: string;
  serviceId: string | null;
  serviceName: string;
  category: ServiceCategory | 'unknown';
  logoUrl: string;
  status: 'active' | 'trial' | 'cancelled' | 'unknown';

  detectedAmount: number | null;
  detectedCurrency: string;
  billingFrequency: 'monthly' | 'yearly' | 'weekly' | 'unknown';
  normalizedMonthlyAmount: number | null;

  firstSeenDate: string;
  lastChargeDate: string;
  nextExpectedCharge: string | null;

  matchConfidence: 'high' | 'medium' | 'low';
  matchMethod: 'known-service' | 'pattern' | 'manual';
  senderDomain: string;
  senderEmail: string;

  relatedEmailIds: string[];
  emailCount: number;

  cancellationUrl: string | null;
  cancellationDifficulty: number | null;
  cancellationNotes: string | null;

  isHidden: boolean;
  userNotes: string;
}

export interface DetectionStats {
  totalEmails: number;
  receipts: number;
  promotional: number;
  trials: number;
  cancellations: number;
  newsletters: number;
  irrelevant: number;
  knownServiceMatches: number;
  patternMatches: number;
}

export interface DetectionResult {
  subscriptions: DetectedSubscription[];
  promotionalEmails: ClassifiedEmail[];
  unmatchedEmails: ClassifiedEmail[];
  ignoredEmails: ClassifiedEmail[];
  classifiedEmails: ClassifiedEmail[];
  stats: DetectionStats;
}

/* ─── Compound TLDs ──────────────────────────────────── */

const COMPOUND_TLDS = new Set([
  'co.uk', 'co.jp', 'co.kr', 'co.nz', 'co.za', 'co.in', 'co.id',
  'com.au', 'com.br', 'com.cn', 'com.mx', 'com.tr', 'com.pk', 'com.sg',
  'gov.pk', 'gov.uk', 'gov.au', 'gov.in',
  'org.uk', 'org.au', 'net.au', 'net.pk',
  'edu.pk', 'ac.uk',
]);

export function extractRootDomain(domain: string): string {
  const d = domain.toLowerCase();
  const parts = d.split('.');
  if (parts.length <= 2) return d;
  const lastTwo = parts.slice(-2).join('.');
  if (COMPOUND_TLDS.has(lastTwo)) {
    return parts.length >= 3 ? parts.slice(-3).join('.') : d;
  }
  return parts.slice(-2).join('.');
}

function getDomain(email: string): string {
  const at = email.lastIndexOf('@');
  return at === -1 ? email.toLowerCase() : email.substring(at + 1).toLowerCase();
}

/* ─── Service Name Extraction ────────────────────────── */

const PERSON_NAME_RE = /^[A-Z][a-z]{1,14}\s+[A-Z][a-z]{1,14}(\s+[A-Z][a-z]{1,14})?$/;
const GENERIC_NAMES = /^(no[\s-]?reply|billing|support|info|admin|notifications?|alerts?|mail|email|noreply|team|service|help|sales|contact)$/i;
const CLEAN_SUFFIXES = /\s*(Inc\.?|LLC|Ltd\.?|Team|Support|Billing|no-reply|noreply|GmbH|Corp\.?|Co\.?)$/gi;
const SUBDOMAIN_PREFIXES = /^(mail|email|billing|noreply|ebills|newsletter|payments|alert|notifications?)\./i;

function extractServiceName(fromName: string, _fromEmail: string, senderDomain: string): string {
  const trimmed = fromName?.trim();

  // Check if fromName is usable (not a person's name, not generic)
  if (trimmed && !PERSON_NAME_RE.test(trimmed) && !GENERIC_NAMES.test(trimmed) && trimmed.length > 1) {
    return trimmed.replace(CLEAN_SUFFIXES, '').trim();
  }

  // Extract from domain
  const root = extractRootDomain(senderDomain);
  const cleaned = root.replace(SUBDOMAIN_PREFIXES, '');
  const namePart = cleaned.split('.')[0];

  if (namePart.length <= 4) return namePart.toUpperCase();

  // Try to split hyphenated names
  if (namePart.includes('-')) {
    return namePart.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }

  return namePart.charAt(0).toUpperCase() + namePart.slice(1);
}

/* ─── Confidence Scoring ─────────────────────────────── */

function calculateConfidence(
  emails: ClassifiedEmail[],
  matchMethod: 'known-service' | 'pattern',
  amountFound: boolean
): 'high' | 'medium' | 'low' {
  if (matchMethod === 'known-service') return 'high';

  let score = 0;

  // Email count
  if (emails.length >= 5) score += 3;
  else if (emails.length >= 3) score += 2;
  else if (emails.length >= 2) score += 1;

  // Regularity
  if (emails.length >= 2) {
    const dates = emails
      .map(e => new Date(e.date).getTime())
      .filter(d => !isNaN(d))
      .sort((a, b) => a - b);
    if (dates.length >= 2) {
      const intervals: number[] = [];
      for (let i = 1; i < dates.length; i++) {
        const diff = (dates[i] - dates[i - 1]) / (1000 * 60 * 60 * 24);
        if (diff > 1) intervals.push(diff);
      }
      if (intervals.length >= 1) {
        const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const isRegular = intervals.every(i => Math.abs(i - avg) < avg * 0.35);
        if (isRegular) score += 2;
      }
    }
  }

  // Receipt language
  const hasStrong = emails.some(e =>
    /invoice|bill|payment\s*(processed|confirmed|received)|charged|billing\s*statement/i.test(
      `${e.subject} ${e.bodyText}`
    )
  );
  if (hasStrong) score += 2;

  if (amountFound) score += 2;

  if (score >= 7) return 'high';
  if (score >= 4) return 'medium';
  return 'low';
}

/* ─── Service Matching (Indices) ─────────────────────── */

const domainIndex = new Map<string, KnownService[]>();
const emailIndex = new Map<string, KnownService>();

for (const svc of KNOWN_SERVICES) {
  for (const d of svc.senderDomains) {
    const key = d.toLowerCase();
    if (!domainIndex.has(key)) domainIndex.set(key, []);
    domainIndex.get(key)!.push(svc);
  }
  for (const e of svc.senderEmails) {
    emailIndex.set(e.toLowerCase(), svc);
  }
}

export function matchKnownService(
  rootDomain: string, senderEmail: string, subjects: string[]
): KnownService | null {
  const byEmail = emailIndex.get(senderEmail.toLowerCase());
  if (byEmail) return byEmail;

  const candidates =
    domainIndex.get(rootDomain) ??
    domainIndex.get(extractRootDomain(rootDomain)) ?? [];

  if (candidates.length === 0) {
    const parts = rootDomain.split('.');
    for (let i = 1; i < parts.length; i++) {
      const sub = parts.slice(i).join('.');
      const c = domainIndex.get(sub);
      if (c && c.length > 0) {
        return c.length === 1 ? c[0] : resolveAmbiguous(c, subjects);
      }
    }
    return null;
  }
  if (candidates.length === 1) return candidates[0];
  return resolveAmbiguous(candidates, subjects);
}

function resolveAmbiguous(candidates: KnownService[], subjects: string[]): KnownService | null {
  const text = subjects.join(' ').toLowerCase();
  let best: KnownService | null = null;
  let bestScore = 0;
  for (const svc of candidates) {
    let score = 0;
    for (const kw of svc.subjectKeywords) {
      if (text.includes(kw.toLowerCase())) score += kw.length;
    }
    if (score > bestScore) { bestScore = score; best = svc; }
  }
  return best;
}

function filterEmailsForService(emails: ClassifiedEmail[], service: KnownService): ClassifiedEmail[] {
  if (service.subjectKeywords.length === 0) return emails;
  const kws = service.subjectKeywords.map(k => k.toLowerCase());
  return emails.filter(e => {
    const s = `${e.subject} ${e.snippet}`.toLowerCase();
    return kws.some(kw => s.includes(kw));
  });
}

/* ─── Amount Extraction ──────────────────────────────── */

const AMOUNT_PATTERNS: RegExp[] = [
  /(?:charged|amount|total|price|cost|payment|billed)\s*(?:of|:)?\s*(?:Rs\.?\s*|PKR\s*|₨\s*|\$|€|£|₹)?\s*(\d{1,7}(?:,\d{3})*(?:\.\d{1,2})?)/gi,
  /(?:\$|€|£|₹|₨)\s*(\d{1,7}(?:,\d{3})*(?:\.\d{1,2})?)/g,
  /Rs\.?\s*(\d{1,7}(?:,\d{3})*(?:\.\d{1,2})?)/gi,
  /PKR\s*(\d{1,7}(?:,\d{3})*(?:\.\d{1,2})?)/gi,
  /(\d{1,7}(?:,\d{3})*(?:\.\d{1,2})?)\s*(?:USD|EUR|GBP|CAD|AUD|PKR|INR|JPY|CNY|KRW|BRL)/gi,
  /(?:CA|A)\$\s*(\d{1,4}(?:\.\d{2})?)/g,
  /R\$\s*(\d{1,7}(?:,\d{3})*(?:\.\d{2})?)/g,
  /¥\s*(\d{1,7}(?:,\d{3})*)/g,
  /₩\s*(\d{1,7}(?:,\d{3})*)/g,
];

const CURRENCY_DETECT: [RegExp, string][] = [
  [/Rs\.?\s*\d|PKR\s*\d|₨/i, 'PKR'],
  [/€|\bEUR\b/i, 'EUR'], [/£|\bGBP\b/i, 'GBP'],
  [/₹|\bINR\b/i, 'INR'], [/CA\$/i, 'CAD'], [/A\$/i, 'AUD'],
  [/R\$/i, 'BRL'], [/¥|\bJPY\b|\bCNY\b/i, 'JPY'],
  [/₩|\bKRW\b/i, 'KRW'],
];

function detectCurrency(text: string): string {
  for (const [p, c] of CURRENCY_DETECT) { if (p.test(text)) return c; }
  return 'USD';
}

export function extractAmount(
  emails: ClassifiedEmail[]
): { amount: number; currency: string } | null {
  const amountCounts = new Map<number, number>();
  let currency = 'USD';

  for (const email of emails) {
    const text = `${email.subject} ${email.bodyText}`;
    currency = detectCurrency(text);

    for (const pattern of AMOUNT_PATTERNS) {
      pattern.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = pattern.exec(text)) !== null) {
        const raw = m[1].replace(/,/g, '');
        const val = parseFloat(raw);
        if (isNaN(val) || val <= 0) continue;
        const max = ['PKR', 'INR', 'KRW', 'JPY'].includes(currency) ? 500000 : 500;
        if (val > max) continue;

        const start = Math.max(0, m.index - 20);
        const end = Math.min(text.length, m.index + m[0].length + 20);
        const ctx = text.substring(start, end).toLowerCase();
        if (ctx.includes('tax') && !ctx.includes('subtotal')) continue;
        if (ctx.includes('save') || ctx.includes('off') || ctx.includes('discount')) continue;

        const key = Math.round(val * 100) / 100;
        amountCounts.set(key, (amountCounts.get(key) ?? 0) + 1);
      }
    }
  }
  if (amountCounts.size === 0) return null;

  let bestAmount = 0, bestCount = 0;
  for (const [amount, count] of amountCounts) {
    if (count > bestCount || (count === bestCount && amount < bestAmount)) {
      bestAmount = amount; bestCount = count;
    }
  }
  return { amount: bestAmount, currency };
}

/* ─── Billing Frequency ──────────────────────────────── */

export function detectBillingFrequency(
  emails: ClassifiedEmail[]
): 'monthly' | 'yearly' | 'weekly' | 'unknown' {
  const text = emails.map(e => `${e.subject} ${e.bodyText}`).join(' ');

  if (/\bweekly\b|\bper week\b|\/wk\b/i.test(text)) return 'weekly';
  if (/\bannual\b|\byearly\b|\bper year\b|\/yr\b|\/year\b/i.test(text)) return 'yearly';
  if (/\bmonthly\b|\bper month\b|\/mo\b|\/month\b|\bpostpaid\b/i.test(text)) return 'monthly';

  if (emails.length < 2) return 'unknown';

  const dates = emails.map(e => new Date(e.date).getTime()).filter(d => !isNaN(d)).sort((a, b) => a - b);
  if (dates.length < 2) return 'unknown';

  const intervals: number[] = [];
  for (let i = 1; i < dates.length; i++) {
    const diff = (dates[i] - dates[i - 1]) / (1000 * 60 * 60 * 24);
    if (diff > 1) intervals.push(diff);
  }
  if (intervals.length === 0) return 'unknown';

  const avg = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  if (avg <= 10) return 'weekly';
  if (avg <= 45) return 'monthly';
  if (avg <= 400) return 'yearly';
  return 'unknown';
}

/* ─── Status Detection ───────────────────────────────── */

export function detectStatus(
  emails: ClassifiedEmail[], billingFrequency: string
): 'active' | 'trial' | 'cancelled' | 'unknown' {
  const sorted = [...emails].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const latest = sorted[0];
  if (!latest) return 'unknown';

  if (latest.classification === 'trial') return 'trial';
  if (latest.classification === 'cancellation') return 'cancelled';

  const t = `${latest.subject} ${latest.bodyText} ${latest.snippet}`.toLowerCase();
  if (/\bfree trial\b|\btrial (started|period|ending|expires)\b/.test(t)) return 'trial';
  if (/\bcancell?(ed|ation)\b|\bended\b|\bexpired\b|\bunsubscribed?\b|\bterminated\b/.test(t)) return 'cancelled';

  const days = (Date.now() - new Date(latest.date).getTime()) / (1000 * 60 * 60 * 24);
  const thresholds: Record<string, number> = { weekly: 15, monthly: 45, yearly: 550, unknown: 60 };
  return days <= (thresholds[billingFrequency] ?? 60) ? 'active' : 'unknown';
}

function predictNextCharge(lastDate: string, freq: string): string | null {
  if (freq === 'unknown') return null;
  const d = new Date(lastDate);
  if (isNaN(d.getTime())) return null;
  const next = new Date(d);
  if (freq === 'weekly') next.setDate(next.getDate() + 7);
  else if (freq === 'monthly') next.setMonth(next.getMonth() + 1);
  else if (freq === 'yearly') next.setFullYear(next.getFullYear() + 1);
  else return null;
  return next.toISOString();
}

function normalizeToMonthly(amount: number | null, freq: string): number | null {
  if (amount === null || amount === 0) return null;
  if (freq === 'weekly') return Math.round(amount * 4.33 * 100) / 100;
  if (freq === 'yearly') return Math.round((amount / 12) * 100) / 100;
  return amount;
}

/* ─── Category Guessing ──────────────────────────────── */

const CATEGORY_KW: [RegExp, ServiceCategory][] = [
  [/\b(broadband|fiber|postpaid|data plan|mobile|telecom|ISP|internet|cellular|SIM|LTE|4G|5G)\b/i, 'communication'],
  [/\b(gym|workout|fitness|exercise|training)\b/i, 'fitness'],
  [/\b(news|journalism|magazine)\b/i, 'news-media'],
  [/\b(software|tool|app|SaaS|workspace|cloud)\b/i, 'productivity'],
  [/\b(vpn|antivirus|security|firewall)\b/i, 'security-vpn'],
  [/\b(course|learning|lesson|tutorial|education|class|lecture)\b/i, 'education'],
  [/\b(stream|movie|show|episode|watch|listen|music|audio|video)\b/i, 'entertainment'],
  [/\b(food|delivery|meal|restaurant|groceries)\b/i, 'food-delivery'],
  [/\b(storage|backup|drive|files|sync)\b/i, 'cloud-storage'],
  [/\b(health|meditation|mindfulness|therapy|wellness)\b/i, 'health'],
];

function guessCategory(emails: ClassifiedEmail[]): ServiceCategory | 'unknown' {
  const text = emails.map(e => `${e.subject} ${e.bodyText}`).join(' ');
  for (const [p, cat] of CATEGORY_KW) { if (p.test(text)) return cat; }
  return 'unknown';
}

/* ─── Pattern Detection ──────────────────────────────── */

function detectFromPatterns(
  emails: ClassifiedEmail[], rootDomain: string
): DetectedSubscription | null {
  const receiptEmails = emails.filter(
    e => e.classification === 'receipt' || e.classification === 'trial'
  );
  if (receiptEmails.length === 0) return null;

  const sorted = [...receiptEmails].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const senderEmail = sorted[0].from;
  const serviceName = extractServiceName(sorted[0].fromName, senderEmail, rootDomain);
  const freq = detectBillingFrequency(receiptEmails);
  const amountInfo = extractAmount(receiptEmails);
  const status = detectStatus(receiptEmails, freq);
  const category = guessCategory(receiptEmails);
  const confidence = calculateConfidence(receiptEmails, 'pattern', !!amountInfo);

  const slug = rootDomain.replace(/\./g, '-');

  return {
    id: `pattern-${slug}`,
    serviceId: null,
    serviceName,
    category: category === 'unknown' ? 'other' : category,
    logoUrl: '🌐',
    status,
    detectedAmount: amountInfo?.amount ?? null,
    detectedCurrency: amountInfo?.currency ?? 'USD',
    billingFrequency: freq,
    normalizedMonthlyAmount: normalizeToMonthly(amountInfo?.amount ?? null, freq),
    firstSeenDate: sorted[0].date,
    lastChargeDate: sorted[sorted.length - 1].date,
    nextExpectedCharge: status === 'active' ? predictNextCharge(sorted[sorted.length - 1].date, freq) : null,
    matchConfidence: confidence,
    matchMethod: 'pattern',
    senderDomain: rootDomain,
    senderEmail,
    relatedEmailIds: receiptEmails.map(e => e.id),
    emailCount: receiptEmails.length,
    cancellationUrl: null,
    cancellationDifficulty: null,
    cancellationNotes: "This service wasn't in our database. Visit their website to manage your subscription.",
    isHidden: false,
    userNotes: '',
  };
}

/* ─── Domain Grouping with Merging ───────────────────── */

function groupAndMergeDomains(emails: ClassifiedEmail[]): Map<string, ClassifiedEmail[]> {
  const groups = new Map<string, ClassifiedEmail[]>();
  for (const email of emails) {
    const root = extractRootDomain(getDomain(email.from));
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root)!.push(email);
  }
  return groups;
}

/* ─── Main Detection ─────────────────────────────────── */

export async function detectSubscriptions(
  emails: EmailMessage[]
): Promise<DetectionResult> {
  const classified = classifyEmails(emails);

  const receipts: ClassifiedEmail[] = [];
  const trials: ClassifiedEmail[] = [];
  const cancellations: ClassifiedEmail[] = [];
  const promotional: ClassifiedEmail[] = [];
  const ignored: ClassifiedEmail[] = [];

  for (const email of classified) {
    switch (email.classification) {
      case 'receipt': receipts.push(email); break;
      case 'trial': trials.push(email); break;
      case 'cancellation': cancellations.push(email); break;
      case 'promotional': promotional.push(email); break;
      default: ignored.push(email); break;
    }
  }

  const detectable = [...receipts, ...trials, ...cancellations];
  const groups = groupAndMergeDomains(detectable);

  const subscriptions: DetectedSubscription[] = [];
  const matchedIds = new Set<string>();
  let knownMatches = 0, patternMatches = 0;

  for (const [rootDomain, domainEmails] of groups) {
    const subjects = domainEmails.map(e => e.subject);
    const senderEmail = domainEmails[0]?.from ?? '';
    const service = matchKnownService(rootDomain, senderEmail, subjects);

    if (service) {
      const svcEmails = filterEmailsForService(domainEmails, service);
      if (svcEmails.length === 0) continue;
      for (const e of svcEmails) matchedIds.add(e.id);

      const sorted = [...svcEmails].sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );
      const freq = detectBillingFrequency(svcEmails);
      const amountInfo = extractAmount(svcEmails);
      const status = detectStatus(svcEmails, freq);

      subscriptions.push({
        id: `known-${service.id}`,
        serviceId: service.id,
        serviceName: service.name,
        category: service.category,
        logoUrl: service.logoUrl,
        status,
        detectedAmount: amountInfo?.amount ?? null,
        detectedCurrency: amountInfo?.currency ?? 'USD',
        billingFrequency: freq,
        normalizedMonthlyAmount: normalizeToMonthly(amountInfo?.amount ?? null, freq),
        firstSeenDate: sorted[0]?.date ?? '',
        lastChargeDate: sorted[sorted.length - 1]?.date ?? '',
        nextExpectedCharge: status === 'active'
          ? predictNextCharge(sorted[sorted.length - 1]?.date ?? '', freq) : null,
        matchConfidence: 'high',
        matchMethod: 'known-service',
        senderDomain: rootDomain,
        senderEmail,
        relatedEmailIds: svcEmails.map(e => e.id),
        emailCount: svcEmails.length,
        cancellationUrl: service.cancellationUrl || null,
        cancellationDifficulty: service.cancellationDifficulty,
        cancellationNotes: service.cancellationNotes || null,
        isHidden: false,
        userNotes: '',
      });
      knownMatches++;
    } else {
      const patternSub = detectFromPatterns(domainEmails, rootDomain);
      if (patternSub) {
        for (const e of domainEmails) matchedIds.add(e.id);
        subscriptions.push(patternSub);
        patternMatches++;
      }
    }
  }

  // Cross-reference cancellation emails
  for (const cancel of cancellations) {
    const domain = extractRootDomain(getDomain(cancel.from));
    const sub = subscriptions.find(s => s.senderDomain === domain);
    if (sub) {
      const subLast = new Date(sub.lastChargeDate).getTime();
      const cancelDate = new Date(cancel.date).getTime();
      if (cancelDate >= subLast) {
        sub.status = 'cancelled';
        sub.nextExpectedCharge = null;
      }
    }
  }

  const unmatchedEmails = detectable.filter(e => !matchedIds.has(e.id));

  return {
    subscriptions,
    promotionalEmails: promotional,
    unmatchedEmails,
    ignoredEmails: ignored,
    classifiedEmails: classified,
    stats: {
      totalEmails: emails.length,
      receipts: receipts.length,
      promotional: promotional.length,
      trials: trials.length,
      cancellations: cancellations.length,
      newsletters: ignored.filter(e => e.classification === 'newsletter').length,
      irrelevant: ignored.filter(e => e.classification === 'irrelevant' || e.classification === 'account').length,
      knownServiceMatches: knownMatches,
      patternMatches,
    },
  };
}
