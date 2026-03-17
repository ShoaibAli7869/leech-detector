/* ─── IndexedDB Storage via idb ────────────────────────
 * DB: 'leech-detector-db' v5
 * Stores: 'emails', 'scans', 'subscriptions',
 *         'classified-emails', 'trials', 'health-reports'
 * ──────────────────────────────────────────────────── */

import { openDB, type IDBPDatabase } from "idb";
import type { EmailMessage } from "./gmail-api";
import type { ClassifiedEmail, EmailClassification } from "./email-classifier";
import type { SubscriptionHealthReport } from "@/types/health";

const DB_NAME = "leech-detector-db";
const DB_VERSION = 5;

interface ScanInfo {
  date: string;
  count: number;
}

let dbInstance: IDBPDatabase | null = null;

async function getDB(): Promise<IDBPDatabase> {
  if (dbInstance) return dbInstance;
  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) {
        const emailStore = db.createObjectStore("emails", { keyPath: "id" });
        emailStore.createIndex("by-from", "from");
        emailStore.createIndex("by-date", "date");
        db.createObjectStore("scans", { keyPath: "key" });
      }
      if (oldVersion < 2) {
        const subStore = db.createObjectStore("subscriptions", {
          keyPath: "id",
        });
        subStore.createIndex("by-serviceId", "serviceId");
        subStore.createIndex("by-category", "category");
        subStore.createIndex("by-status", "status");
      }
      if (oldVersion < 3) {
        const clsStore = db.createObjectStore("classified-emails", {
          keyPath: "id",
        });
        clsStore.createIndex("by-classification", "classification");
        clsStore.createIndex("by-from", "from");
      }
      if (oldVersion < 4) {
        const trialStore = db.createObjectStore("trials", { keyPath: "id" });
        trialStore.createIndex("trialStatus", "trialStatus");
        trialStore.createIndex("trialEndDate", "trialEndDate");
        trialStore.createIndex("senderDomain", "senderDomain");
      }
      if (oldVersion < 5) {
        // Store subscription health reports keyed by subscription id
        const healthStore = db.createObjectStore("health-reports", {
          keyPath: "subscriptionId",
        });
        // index by score for fast queries
        healthStore.createIndex("by-score", "overallScore");
      }
    },
  });
  return dbInstance;
}

export async function initDB(): Promise<IDBPDatabase> {
  return getDB();
}

/* ─── Emails ─────────────────────────────────────────── */

export async function storeEmails(emails: EmailMessage[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction("emails", "readwrite");
  for (const email of emails) tx.objectStore("emails").put(email);
  await tx.done;
}

export async function getAllEmails(): Promise<EmailMessage[]> {
  const db = await getDB();
  return db.getAll("emails");
}

export async function getEmailCount(): Promise<number> {
  const db = await getDB();
  return db.count("emails");
}

/* ─── Classified Emails ──────────────────────────────── */

export async function storeClassifiedEmails(
  emails: ClassifiedEmail[],
): Promise<void> {
  const db = await getDB();
  const tx = db.transaction("classified-emails", "readwrite");
  for (const e of emails) tx.objectStore("classified-emails").put(e);
  await tx.done;
}

export async function getClassifiedEmails(): Promise<ClassifiedEmail[]> {
  const db = await getDB();
  return db.getAll("classified-emails");
}

export async function getEmailsByClassification(
  classification: EmailClassification,
): Promise<ClassifiedEmail[]> {
  const db = await getDB();
  return db.getAllFromIndex(
    "classified-emails",
    "by-classification",
    classification,
  );
}

/* ─── Scans ──────────────────────────────────────────── */

export async function getLastScanInfo(): Promise<ScanInfo | null> {
  const db = await getDB();
  const result = await db.get("scans", "last-scan");
  if (!result) return null;
  return { date: result.date, count: result.count };
}

export async function saveLastScanInfo(
  date: string,
  count: number,
): Promise<void> {
  const db = await getDB();
  await db.put("scans", { key: "last-scan", date, count });
}

/* ─── Trials ─────────────────────────────────────────── */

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
  postTrialFrequency: "monthly" | "yearly" | "weekly" | "unknown";
  trialStatus: "active" | "expiring-soon" | "expired" | "converted" | "unknown";
  alertDismissed: boolean;
  alertDates: string[];
  sourceEmailIds: string[];
  confidence: "high" | "medium" | "low";
  cancellationUrl: string | null;
  cancellationGuideExists: boolean;
}

export async function storeTrials(trials: DetectedTrial[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction("trials", "readwrite");
  for (const t of trials) tx.objectStore("trials").put(t);
  await tx.done;
}

export async function getAllTrials(): Promise<DetectedTrial[]> {
  const db = await getDB();
  return db.getAll("trials");
}

export async function getActiveTrials(): Promise<DetectedTrial[]> {
  const db = await getDB();
  // Use the trialStatus index to fetch active and expiring-soon trials.
  const active = await db.getAllFromIndex("trials", "trialStatus", "active");
  const expiring = await db.getAllFromIndex(
    "trials",
    "trialStatus",
    "expiring-soon",
  );
  // Merge, preserving uniqueness by id (in case of accidental duplicates).
  const map = new Map<string, DetectedTrial>();
  for (const t of active) map.set(t.id, t);
  for (const t of expiring) map.set(t.id, t);
  return Array.from(map.values());
}

export async function updateTrial(
  id: string,
  updates: Partial<DetectedTrial>,
): Promise<void> {
  const db = await getDB();
  const tx = db.transaction("trials", "readwrite");
  const store = tx.objectStore("trials");
  const existing = await store.get(id);
  if (!existing) {
    // If the record doesn't exist, we can choose to create it or do nothing.
    // Here we do nothing to avoid accidentally creating incomplete records.
    await tx.done;
    return;
  }
  const updated = { ...existing, ...updates };
  await store.put(updated);
  await tx.done;
}

export async function dismissTrialAlert(id: string): Promise<void> {
  // Mark the alert as dismissed for the given trial.
  await updateTrial(id, { alertDismissed: true });
}

export async function clearAllTrials(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction("trials", "readwrite");
  await tx.objectStore("trials").clear();
  await tx.done;
}

/* ─── Health Reports ────────────────────────────────── */

export async function storeHealthReport(
  report: SubscriptionHealthReport,
): Promise<void> {
  const db = await getDB();
  const tx = db.transaction("health-reports", "readwrite");
  await tx.objectStore("health-reports").put(report);
  await tx.done;
}

export async function storeHealthReports(
  reports: SubscriptionHealthReport[],
): Promise<void> {
  const db = await getDB();
  const tx = db.transaction("health-reports", "readwrite");
  for (const r of reports) tx.objectStore("health-reports").put(r);
  await tx.done;
}

export async function getHealthReport(
  subscriptionId: string,
): Promise<SubscriptionHealthReport | null> {
  const db = await getDB();
  return db.get("health-reports", subscriptionId);
}

export async function getAllHealthReports(): Promise<
  SubscriptionHealthReport[]
> {
  const db = await getDB();
  return db.getAll("health-reports");
}

export async function clearAllHealthReports(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction("health-reports", "readwrite");
  await tx.objectStore("health-reports").clear();
  await tx.done;
}

/* ─── Clear All ─────────────────────────────────────── */

export async function clearAllEmails(): Promise<void> {
  const db = await getDB();

  const txE = db.transaction("emails", "readwrite");
  await txE.objectStore("emails").clear();
  await txE.done;

  const txS = db.transaction("scans", "readwrite");
  await txS.objectStore("scans").clear();
  await txS.done;

  const txSub = db.transaction("subscriptions", "readwrite");
  await txSub.objectStore("subscriptions").clear();
  await txSub.done;

  const txCls = db.transaction("classified-emails", "readwrite");
  await txCls.objectStore("classified-emails").clear();
  await txCls.done;

  const txTr = db.transaction("trials", "readwrite");
  await txTr.objectStore("trials").clear();
  await txTr.done;
}
