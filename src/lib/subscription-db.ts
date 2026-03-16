/* ─── Subscription IndexedDB Storage ──────────────────
 * Object store: 'subscriptions' in leech-detector-db v2
 * ──────────────────────────────────────────────────── */

import { initDB } from './email-db';
import type { DetectedSubscription } from './subscription-matcher';

export async function storeSubscriptions(
  subscriptions: DetectedSubscription[]
): Promise<void> {
  const db = await initDB();
  const tx = db.transaction('subscriptions', 'readwrite');
  const store = tx.objectStore('subscriptions');
  for (const sub of subscriptions) {
    store.put(sub);
  }
  await tx.done;
}

export async function getAllSubscriptions(): Promise<DetectedSubscription[]> {
  const db = await initDB();
  return db.getAll('subscriptions');
}

export async function updateSubscription(
  id: string,
  updates: Partial<DetectedSubscription>
): Promise<void> {
  const db = await initDB();
  const existing = await db.get('subscriptions', id);
  if (!existing) return;
  const updated = { ...existing, ...updates };
  await db.put('subscriptions', updated);
}

export async function hideSubscription(id: string): Promise<void> {
  return updateSubscription(id, { isHidden: true });
}

export async function unhideSubscription(id: string): Promise<void> {
  return updateSubscription(id, { isHidden: false });
}

export async function deleteSubscription(id: string): Promise<void> {
  const db = await initDB();
  await db.delete('subscriptions', id);
}

export async function clearAllSubscriptions(): Promise<void> {
  const db = await initDB();
  const tx = db.transaction('subscriptions', 'readwrite');
  await tx.objectStore('subscriptions').clear();
  await tx.done;
}
