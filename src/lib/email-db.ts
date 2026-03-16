/* ─── IndexedDB Storage via idb ────────────────────────
 * DB: 'leech-detector-db' v4
 * Stores: 'emails', 'scans', 'subscriptions',
 *         'classified-emails', 'trials'
 * ──────────────────────────────────────────────────── */

import { openDB, type IDBPDatabase } from "idb";
import type { EmailMessage } from "./gmail-api";
import type { ClassifiedEmail, EmailClassification } from "./email-classifier";

const DB_NAME = "leech-detector-db";
const DB_VERSION = 4;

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
        const subStore = db.createObjectStore("subscriptions", { keyPath: "id" });
        subStore.createIndex("by-serviceId", "serviceId");
        subStore.createIndex("by-category", "category");
        subStore.createIndex("by-status", "status");
      }
      if (oldVersion < 3) {
        const clsStore = db.createObjectStore("classified-emails", { keyPath: "id" });
        clsStore.createIndex("by-classification", "classification");
        clsStore.createIndex("by-from", "from");
      }
      if (oldVersion < 4) {
        const trialStore = db.createObjectStore("trials", { keyPath: "id" });
        trialStore.createIndex("trialStatus", "trialStatus");
        trialStore.createIndex("trialEndDate", "trialEndDate");
        trialStore.createIndex("senderDomain", "senderDomain");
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

export async function storeClassifiedEmails(emails: ClassifiedEmail[]): Promise<void> {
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
  classification: EmailClassification
): Promise<ClassifiedEmail[]> {
  const db = await getDB();
  return db.getAllFromIndex("classified-emails", "by-classification", classification);
}

/* ─── Scans ──────────────────────────────────────────── */

export async function getLastScanInfo(): Promise<ScanInfo | null> {
  const db = await getDB();
  const result = await db.get("scans", "last-scan");
  if (!result) return null;
  return { date: result.date, count: result.count };
}

export async function saveLastScanInfo(date: string, count: number): Promise<void> {
  const db = await getDB();
  await db.put("scans", { key: "last-scan", date, count });
}

/* ─── Clear All ──────────────────────────────────────── */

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
