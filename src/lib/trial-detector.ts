/* ─── Trial Detection Engine ─────────────────────────
 * Analyzes trial-classified emails to extract structured
 * trial information: duration, end date, pricing, status.
 * ──────────────────────────────────────────────────── */

import type { ClassifiedEmail } from '@/lib/email-classifier';
import { KNOWN_SERVICES, type KnownService } from '@/data/known-services';
import { findGuide } from '@/data/cancellation-guides';

/* ─── Types ───────────────────────────────────────── */

export interface DetectedTrial {
  id: string;
  serviceName: string;
  serviceId: string | null;
  senderDomain: string;
  senderEmail: string;
  trialStartDate: string | null;
  trialEndDate: string | null;
  trialDurationDays: number | null;
  postTrialAmount: number | null;
  postTrialCurrency: string;
  postTrialFrequency: 'monthly' | 'yearly' | 'weekly' | 'unknown';
  trialStatus: 'active' | 'expiring-soon' | 'expired' | 'converted' | 'unknown';
  alertDismissed: boolean;
  alertDates: string[];
  sourceEmailIds: string[];
  confidence: 'high' | 'medium' | 'low';
  cancellationUrl: string | null;
  cancellationGuideExists: boolean;
}

/* ─── Duration patterns ───────────────────────────── */

const DURATION_PATTERNS: Array<{
  regex: RegExp;
  extract: (m: RegExpMatchArray) => { days: number } | { dateStr: string };
}> = [
  { regex: /(\d+)\s*[-\s]?\s*day\s+(?:free\s+)?trial/i, extract: m => ({ days: parseInt(m[1]) }) },
  { regex: /(?:free\s+)?trial\s+(?:for\s+)?(\d+)\s+days/i, extract: m => ({ days: parseInt(m[1]) }) },
  { regex: /(\d+)\s*[-\s]?\s*month\s+(?:free\s+)?trial/i, extract: m => ({ days: parseInt(m[1]) * 30 }) },
  { regex: /(\d+)\s*[-\s]?\s*week\s+(?:free\s+)?trial/i, extract: m => ({ days: parseInt(m[1]) * 7 }) },
  { regex: /free\s+for\s+(\d+)\s+(day|week|month|year)s?/i, extract: m => ({ days: toDays(parseInt(m[1]), m[2]) }) },
  { regex: /(?:trial\s+)?(?:ends?|expires?)\s+in\s+(\d+)\s+(day|week|month)s?/i, extract: m => ({ days: toDays(parseInt(m[1]), m[2]) }) },
  { regex: /trial\s+(?:ends?|expires?)\s+(?:on\s+)?(\w+\s+\d{1,2},?\s*\d{4})/i, extract: m => ({ dateStr: m[1] }) },
  { regex: /trial\s+(?:until|through|till)\s+(\w+\s+\d{1,2},?\s*\d{4})/i, extract: m => ({ dateStr: m[1] }) },
];

function toDays(value: number, unit: string): number {
  switch (unit.toLowerCase()) {
    case 'day': case 'days': return value;
    case 'week': case 'weeks': return value * 7;
    case 'month': case 'months': return value * 30;
    case 'year': case 'years': return value * 365;
    default: return value;
  }
}

/* ─── Pricing patterns ────────────────────────────── */

const PRICE_PATTERNS = [
  /then\s+\$?([\d,.]+)\s*\/?\s*(mo(?:nth)?|yr|year|week|wk)/i,
  /after\s+(?:your\s+)?(?:free\s+)?trial[:\s]+\$?([\d,.]+)\s*\/?\s*(mo(?:nth)?|yr|year|week|wk)/i,
  /\$?([\d,.]+)\s*\/?\s*(mo(?:nth)?|yr|year)\s+after\s+(?:your\s+)?(?:free\s+)?trial/i,
  /will\s+be\s+charged\s+\$?([\d,.]+)\s*\/?\s*(mo(?:nth)?|yr|year|week|wk)?/i,
  /billed\s+\$?([\d,.]+)\s*\/?\s*(mo(?:nth)?|yr|year|week|wk)/i,
];

function parseFrequency(raw: string): 'monthly' | 'yearly' | 'weekly' | 'unknown' {
  const l = raw?.toLowerCase() ?? '';
  if (/^mo|month/.test(l)) return 'monthly';
  if (/^yr|year/.test(l)) return 'yearly';
  if (/^w|week/.test(l)) return 'weekly';
  return 'unknown';
}

/* ─── Extraction helpers ──────────────────────────── */

function extractTrialDuration(email: ClassifiedEmail): {
  durationDays: number | null;
  endDate: string | null;
} {
  const text = `${email.subject ?? ''} ${email.bodyText ?? ''}`;
  for (const { regex, extract } of DURATION_PATTERNS) {
    const m = text.match(regex);
    if (!m) continue;
    const result = extract(m);
    if ('days' in result) {
      const endDate = email.date
        ? new Date(new Date(email.date).getTime() + result.days * 864e5).toISOString()
        : null;
      return { durationDays: result.days, endDate };
    }
    if ('dateStr' in result) {
      try {
        const parsed = new Date(result.dateStr);
        if (!isNaN(parsed.getTime())) {
          const dur = email.date
            ? Math.round((parsed.getTime() - new Date(email.date).getTime()) / 864e5)
            : null;
          return { durationDays: dur, endDate: parsed.toISOString() };
        }
      } catch { /* skip bad dates */ }
    }
  }
  return { durationDays: null, endDate: null };
}

function extractPostTrialPricing(email: ClassifiedEmail): {
  amount: number; currency: string; frequency: 'monthly' | 'yearly' | 'weekly' | 'unknown';
} | null {
  const text = `${email.subject ?? ''} ${email.bodyText ?? ''}`;
  for (const regex of PRICE_PATTERNS) {
    const m = text.match(regex);
    if (!m) continue;
    const amount = parseFloat(m[1].replace(/,/g, ''));
    if (isNaN(amount) || amount <= 0) continue;
    return { amount, currency: 'USD', frequency: m[2] ? parseFrequency(m[2]) : 'monthly' };
  }
  return null;
}

function getDomain(email: string): string {
  return email.split('@')[1]?.toLowerCase() ?? '';
}

function extractCleanName(fromName: string, domain: string): string {
  if (fromName && !/^[a-z0-9@._-]+$/i.test(fromName)) return fromName;
  const base = domain.replace(/^(www\.|mail\.|noreply\.)/, '').split('.')[0];
  return base.charAt(0).toUpperCase() + base.slice(1);
}

/* ─── Status ──────────────────────────────────────── */

function determineTrialStatus(
  endDate: string | null,
  converted: boolean,
  now: Date,
): DetectedTrial['trialStatus'] {
  if (converted) return 'converted';
  if (!endDate) return 'unknown';
  const days = (new Date(endDate).getTime() - now.getTime()) / 864e5;
  if (days < 0) return 'expired';
  if (days <= 3) return 'expiring-soon';
  return 'active';
}

function generateAlertDates(endDate: string): string[] {
  const end = new Date(endDate);
  const now = new Date();
  return [3, 1, 0]
    .map(d => {
      const dt = new Date(end);
      dt.setDate(dt.getDate() - d);
      return dt;
    })
    .filter(dt => dt > now)
    .map(dt => dt.toISOString());
}

/* ─── Conversion check ────────────────────────────── */

function checkTrialConversion(
  senderDomain: string,
  trialEndDate: string | null,
  allEmails: ClassifiedEmail[],
): boolean {
  if (!trialEndDate) return false;
  const endTs = new Date(trialEndDate).getTime();
  return allEmails.some(
    e => e.classification === 'receipt' && getDomain(e.from) === senderDomain
      && new Date(e.date).getTime() > endTs,
  );
}

/* ─── Main detection ──────────────────────────────── */

export function detectTrials(
  trialEmails: ClassifiedEmail[],
  allEmails: ClassifiedEmail[],
): DetectedTrial[] {
  const now = new Date();
  // Group by sender domain
  const byDomain = new Map<string, ClassifiedEmail[]>();
  for (const e of trialEmails) {
    const d = getDomain(e.from);
    if (!d) continue;
    byDomain.set(d, [...(byDomain.get(d) ?? []), e]);
  }

  const results: DetectedTrial[] = [];

  for (const [domain, emails] of byDomain) {
    // Use the earliest email as the "start" indicator
    const sorted = [...emails].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const first = sorted[0];

    // Try to extract duration from any email in the group
    let duration: { durationDays: number | null; endDate: string | null } = { durationDays: null, endDate: null };
    for (const e of sorted) {
      const d = extractTrialDuration(e);
      if (d.durationDays || d.endDate) { duration = d; break; }
    }

    // Try to extract pricing from any email
    let pricing: { amount: number; currency: string; frequency: 'monthly' | 'yearly' | 'weekly' | 'unknown' } | null = null;
    for (const e of sorted) {
      pricing = extractPostTrialPricing(e);
      if (pricing) break;
    }

    // Match to known service
    const knownService = KNOWN_SERVICES.find(s =>
      s.senderDomains.some((md: string) => domain === md || domain.endsWith('.' + md)),
    );

    const serviceName = knownService?.name ?? extractCleanName(first.fromName ?? '', domain);
    const serviceId = knownService?.id ?? null;
    const guide = serviceId ? findGuide(serviceId) : null;

    const converted = checkTrialConversion(domain, duration.endDate, allEmails);
    const status = determineTrialStatus(duration.endDate, converted, now);

    const trial: DetectedTrial = {
      id: `trial-${domain}-${new Date(first.date).getTime()}`,
      serviceName,
      serviceId,
      senderDomain: domain,
      senderEmail: first.from,
      trialStartDate: first.date,
      trialEndDate: duration.endDate,
      trialDurationDays: duration.durationDays,
      postTrialAmount: pricing?.amount ?? null,
      postTrialCurrency: pricing?.currency ?? 'USD',
      postTrialFrequency: pricing?.frequency ?? 'unknown',
      trialStatus: status,
      alertDismissed: false,
      alertDates: duration.endDate ? generateAlertDates(duration.endDate) : [],
      sourceEmailIds: sorted.map(e => e.id),
      confidence: knownService ? 'high' : duration.endDate ? 'medium' : 'low',
      cancellationUrl: knownService?.cancellationUrl ?? guide?.cancellationUrl ?? null,
      cancellationGuideExists: !!guide,
    };

    results.push(trial);
  }

  return results;
}
