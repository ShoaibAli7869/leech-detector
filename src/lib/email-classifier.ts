/* ─── Email Classification Engine ─────────────────────
 * Sprint 5: Tighter classification to eliminate false
 * positives. Priority order: irrelevant → account →
 * newsletter → cancellation → promotional → trial → receipt.
 * ──────────────────────────────────────────────────── */

import type { EmailMessage } from './gmail-api';

export type EmailClassification =
  | 'receipt' | 'promotional' | 'trial' | 'cancellation'
  | 'account' | 'newsletter' | 'irrelevant';

export interface ClassifiedEmail extends EmailMessage {
  classification: EmailClassification;
  classificationConfidence: number;
  classificationReasons: string[];
}

/* ─── Billing-context guard ──────────────────────────── */

const BILLING_BODY = /charged|payment\s+processed|invoice\s+amount|total\s+due|card\s+ending\s+in|billing\s+period|amount\s+due|billed\s+to/i;
const HAS_CURRENCY = /[\$€£₹₨¥₩]|\bUSD\b|\bEUR\b|\bGBP\b|\bPKR\b|\bINR\b|\bRs\.?\s*\d/i;

function hasBillingContext(body: string): boolean {
  return BILLING_BODY.test(body) || HAS_CURRENCY.test(body);
}

/* ─── 1. Irrelevant ──────────────────────────────────── */

const IRRELEVANT_SUBJECT: RegExp[] = [
  /\bpassword\s+reset/i, /\breset\s+your\s+password/i,
  /\blogin\s+notification/i, /\bnew\s+sign[\s-]?in/i,
  /\bsecurity\s+alert/i, /\bverify\s+your\s+email/i,
  /\bshipping\s+confirm/i, /\bdelivery\s+(update|notification)/i,
  /\bpackage\s+(has\s+)?arrived/i, /\bjob\s+alert/i,
  /\bhiring\b/i, /\bintern(ship)?\b/i,
  /\bapplication\s+(received|status)/i,
  /\btwo[\s-]?factor/i, /\b2fa\b/i,
  /\bverify\s+your\s+account/i,
  /\bconfirm\s+your\s+email\s+address/i,
];
const IRRELEVANT_SENDERS = ['jobs-noreply@', 'jobalerts@', 'jobs@', 'security@', 'no-reply+security'];

/* ─── 2. Account ─────────────────────────────────────── */

const ACCOUNT_SUBJECT: RegExp[] = [
  /\bimportant\s+updates?\s+to\s+your\b.{0,40}(membership|program|account)/i,
  /\bchanges?\s+to\s+your\b.{0,30}(account|terms|policy|agreement)/i,
  /\bprogram\s+membership\b/i,
  /\baccount\s+update/i,
  /\byour\s+account\s+has\s+been/i,
  /\bterms\s+of\s+service/i,
  /\bpolicy\s+update/i,
  /\bwelcome\s+to\b(?!.{0,30}(subscription|trial|premium|plan|your\s+\w+\s+(plan|trial)))/i,
];

/* ─── 3. Newsletter ──────────────────────────────────── */

const NEWSLETTER_SUBJECT: RegExp[] = [
  /\bnewsletter\b/i, /\bdigest\b/i, /\bweekly\s+update/i,
  /\bdaily\s+brief/i, /\bweekly\s+recap/i, /\bmonthly\s+roundup/i,
];
const NEWSLETTER_SENDERS = ['newsletter@', 'digest@', 'updates@', 'news@', 'weekly@', 'daily@', 'noreply+newsletter'];

// "verify your subscription" from newsletter-like senders = email subscription, not paid
const NEWSLETTER_VERIFY = /\b(verify|confirm)\s+your\s+subscription\b/i;
const NEWSLETTER_SENDER_DOMAINS = ['analystratings', 'substack', 'mailchimp', 'convertkit', 'beehiiv'];

/* ─── 4. Cancellation ────────────────────────────────── */

const CANCEL_SUBJECT: RegExp[] = [
  /\bcancell?ed\b/i, /\bsubscription\s+ended/i,
  /\bsorry\s+to\s+see\s+you\s+go/i, /\baccount\s+closed/i,
  /\bmembership\s+ended/i, /\bunsubscribed?\b/i,
  /\bhas\s+been\s+cancelled/i, /\byou['']?ve\s+cancelled/i,
];

/* ─── 5. Promotional ─────────────────────────────────── */

const PROMO_SUBJECT: RegExp[] = [
  /\d+%\s*off/i, /\bdiscount\b/i, /\blimited\s+time/i,
  /\bspecial\s+offer/i, /\bdon['']?t\s+miss/i, /\blast\s+chance/i,
  /\bhurry\b/i, /\bsave\s+\$/i, /\bsave\s+up\s+to/i,
  /\bupgrade\s+now/i, /\bunlock\b/i, /\bexclusive\s+offer/i,
  /\bpromotional\b/i, /\bcoupon\b/i, /\bpromo\s+code/i,
  /\buse\s+code\b/i, /\boffer\s+expires/i, /\bflash\s+sale/i,
  /enjoy\s+.{0,20}\d+%?\s*off/i, /\btime\s+is\s+running\s+out/i,
  /\bclaim\s+this/i, /\bget\s+started\s+for/i,
  /\bfree\s+upgrade/i, /\brefer\s+a\s+friend/i,
  /\bsale\s+ends/i, /\bdeal\b/i,
  /\bsubscribe\s+now\s+for\s+\$/i,
  /\$\d+\s+off\s+.{0,30}subscription/i,
  /\bfree[\s-]of[\s-]charge\s+upgrade/i,
];
const PROMO_BODY: RegExp[] = [
  /was\s+\$[\d,.]+\s*,?\s*now\s+\$[\d,.]+/i,
  /use\s+code\s+[\w]+/i, /promo\s+code/i,
  /limited\s+time\s+only/i, /!!!+/,
  /sign\s+up\s+today/i, /subscribe\s+now\s+for/i,
  /\$\d+\s+off/i,
];

// Trial PITCH (promotional) vs real trial notification
const TRIAL_PITCH = /\bfree\s+trial\b/i;
const PITCH_URGENCY = /\b(limited\s+time|join\s+now|don['']t\s+miss|sign\s+up|start\s+your|get\s+started)\b/i;
const PITCH_CTA = /\b(join\s+the\s+club|start\s+your\s+trial|sign\s+up|register\s+now|claim\s+your)\b/i;

/* ─── 6. Trial (real, active) ────────────────────────── */

const REAL_TRIAL: RegExp[] = [
  /\byour\s+trial\s+has\s+started/i,
  /\btrial\s+activated/i,
  /\bwelcome\s+to\s+your\s+(free\s+)?trial/i,
  /\btrial\s+ends?\s+on/i,
  /\byou\s+have\s+\d+\s+days?\s+remaining/i,
  /\btrial\s+period\s+has\s+begun/i,
  /\btrial\s+will\s+expire/i,
  /\btrial\s+ending\s+(soon|in)/i,
];

/* ─── 7. Receipt (validated) ─────────────────────────── */

const RECEIPT_SUBJECT: RegExp[] = [
  /\binvoice\b/i, /\breceipt\b/i,
  /\bpayment\s+confirm/i, /\bpayment\s+processed/i,
  /\bbilling\s+statement/i, /\byour\s+bill\b/i,
  /\bpostpaid\s+invoice/i, /\bmonthly\s+bill/i,
  /\bcharge\s+confirm/i, /\byour\s+payment\b/i,
  /\bsuccessfully\s+charged/i, /\bauto[\s-]?pay/i,
  /\brecurring\s+payment/i,
  /\bsubscription\s+(has\s+been\s+)?renewed/i,
  /\bplan\s+renewal/i, /\bmembership\s+renewed/i,
];
const RECEIPT_BODY: RegExp[] = [
  /amount\s+charged\s*[:.]?\s*[\$€£₹₨]/i,
  /total\s*[:.]?\s*[\$€£₹₨]/i,
  /payment\s+of\s+[\$€£₹₨]/i,
  /billed\s+[\$€£₹₨]/i,
  /charged\s+to\s+your/i,
  /card\s+ending\s+in/i,
  /next\s+billing\s+date/i,
  /billing\s+period/i,
  /payment\s+received/i,
];
const BILLING_SENDERS = ['billing@', 'invoice@', 'receipt@', 'payments@', 'accounts@'];

/* ─── Scoring Engine ─────────────────────────────────── */

function countMatches(text: string, patterns: RegExp[]): string[] {
  const hits: string[] = [];
  for (const p of patterns) {
    if (p.test(text)) hits.push(p.source.slice(0, 40));
  }
  return hits;
}

function toConf(n: number): number {
  return n >= 3 ? 0.9 : n >= 2 ? 0.7 : 0.5;
}

export function classifyEmail(email: EmailMessage): ClassifiedEmail {
  const subj = email.subject;
  const body = email.bodyText || email.snippet || '';
  const from = email.from.toLowerCase();
  const fullText = `${subj} ${body}`;

  /* --- 1. Irrelevant ---------------------------------- */
  const irrelHits = countMatches(subj, IRRELEVANT_SUBJECT);
  if (IRRELEVANT_SENDERS.some(s => from.includes(s))) irrelHits.push('Sender: irrelevant');
  if (irrelHits.length > 0) {
    return mk(email, 'irrelevant', toConf(irrelHits.length), irrelHits);
  }

  /* --- 2. Account ------------------------------------- */
  const acctHits = countMatches(subj, ACCOUNT_SUBJECT);
  if (acctHits.length > 0 && !hasBillingContext(body)) {
    return mk(email, 'account', toConf(acctHits.length), acctHits);
  }

  /* --- 3. Newsletter ---------------------------------- */
  const nlHits = countMatches(subj, NEWSLETTER_SUBJECT);
  if (NEWSLETTER_SENDERS.some(s => from.includes(s))) nlHits.push('Sender: newsletter');
  // "verify your subscription" from newsletter-ish sender
  if (NEWSLETTER_VERIFY.test(subj)) {
    const isNewsletterDomain = NEWSLETTER_SENDER_DOMAINS.some(d => from.includes(d));
    const isNewsSender = NEWSLETTER_SENDERS.some(s => from.includes(s));
    if ((isNewsletterDomain || isNewsSender || from.includes('alert') || from.includes('rating'))
        && !hasBillingContext(body)) {
      nlHits.push('Email subscription verification (not paid)');
    }
  }
  if (nlHits.length > 0 && !hasBillingContext(body)) {
    return mk(email, 'newsletter', toConf(nlHits.length), nlHits);
  }

  /* --- 4. Cancellation -------------------------------- */
  const cancelHits = countMatches(subj, CANCEL_SUBJECT);
  if (cancelHits.length > 0) {
    return mk(email, 'cancellation', toConf(cancelHits.length), cancelHits);
  }

  /* --- 5. Promotional --------------------------------- */
  const promoSubjHits = countMatches(subj, PROMO_SUBJECT);
  const promoBodyHits = countMatches(body, PROMO_BODY);
  const promoHits = [...promoSubjHits.map(r => `Subj: ${r}`), ...promoBodyHits.map(r => `Body: ${r}`)];

  // Trial PITCH detection: mentions "free trial" but has urgency/CTA
  if (TRIAL_PITCH.test(subj) || TRIAL_PITCH.test(body)) {
    const isPitch = PITCH_URGENCY.test(fullText) || PITCH_CTA.test(fullText);
    const isReal = REAL_TRIAL.some(p => p.test(fullText));
    if (isPitch && !isReal) {
      promoHits.push('Trial pitch (not an active trial)');
    }
  }

  if (promoHits.length > 0) {
    // If ALSO has receipt signals, prefer receipt if body has billing context
    const receiptSubjHits = countMatches(subj, RECEIPT_SUBJECT);
    const receiptBodyHits = countMatches(body, RECEIPT_BODY);
    if ((receiptSubjHits.length + receiptBodyHits.length) > promoHits.length && hasBillingContext(body)) {
      // Fall through to receipt
    } else {
      return mk(email, 'promotional', toConf(promoHits.length), promoHits);
    }
  }

  /* --- 6. Trial (real) -------------------------------- */
  const trialHits = REAL_TRIAL.filter(p => p.test(fullText)).map(p => p.source.slice(0, 40));
  if (trialHits.length > 0) {
    return mk(email, 'trial', toConf(trialHits.length), trialHits);
  }

  /* --- 7. Receipt (validated) ------------------------- */
  const recSubj = countMatches(subj, RECEIPT_SUBJECT);
  const recBody = countMatches(body, RECEIPT_BODY);
  const recHits = [...recSubj.map(r => `Subj: ${r}`), ...recBody.map(r => `Body: ${r}`)];
  if (BILLING_SENDERS.some(s => from.includes(s))) recHits.push('Sender: billing address');

  // Validation: must have at least one strong signal
  const hasAmount = HAS_CURRENCY.test(fullText);
  const hasInvoice = /\binvoice\b/i.test(subj);
  const hasPayment = /\bpayment\s+(processed|confirm)|successfully\s+charged/i.test(subj);
  const hasBill = /\byour\s+bill\b|\bmonthly\s+bill\b|\bbilling\s+statement/i.test(subj);
  const hasBillingSender = BILLING_SENDERS.some(s => from.includes(s));

  if (recHits.length > 0 && (hasAmount || hasInvoice || hasPayment || hasBill || hasBillingSender)) {
    return mk(email, 'receipt', toConf(recHits.length), recHits);
  }

  // Weak receipt: subject matches but no amount/billing context — still receipt if recHits ≥ 2
  if (recHits.length >= 2) {
    return mk(email, 'receipt', 0.4, [...recHits, 'Weak: no billing context']);
  }

  /* --- Default ---------------------------------------- */
  return mk(email, 'irrelevant', 0.3, ['Default: no strong signals']);
}

export function classifyEmails(emails: EmailMessage[]): ClassifiedEmail[] {
  return emails.map(classifyEmail);
}

function mk(
  email: EmailMessage, cls: EmailClassification,
  conf: number, reasons: string[]
): ClassifiedEmail {
  return { ...email, classification: cls, classificationConfidence: conf, classificationReasons: reasons };
}
