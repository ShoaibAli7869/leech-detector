/* ─── Trial IndexedDB Storage ────────────────────────
 * Object store: 'trials' in leech-detector-db v4
 * ──────────────────────────────────────────────────── */

import { initDB } from './email-db';
import type { DetectedTrial } from './trial-detector';

export async function storeTrials(trials: DetectedTrial[]): Promise<void> {
  const db = await initDB();
  const tx = db.transaction('trials', 'readwrite');
  const store = tx.objectStore('trials');

  for (const trial of trials) {
    // Deduplication: same domain + start date within 3 days = update
    const existing = await store.index('senderDomain').getAll(trial.senderDomain);
    const dup = existing.find(e => {
      if (!e.trialStartDate || !trial.trialStartDate) return false;
      const diff = Math.abs(
        new Date(e.trialStartDate).getTime() - new Date(trial.trialStartDate).getTime()
      );
      return diff < 3 * 864e5; // 3 days
    });

    if (dup) {
      // Merge: keep user preferences, update detection data
      const merged = {
        ...trial,
        id: dup.id,
        alertDismissed: dup.alertDismissed,
      };
      store.put(merged);
    } else {
      store.put(trial);
    }
  }
  await tx.done;
}

export async function getAllTrials(): Promise<DetectedTrial[]> {
  const db = await initDB();
  return db.getAll('trials');
}

export async function getActiveTrials(): Promise<DetectedTrial[]> {
  const all = await getAllTrials();
  return all.filter(
    t => t.trialStatus === 'active' || t.trialStatus === 'expiring-soon'
  );
}

export async function updateTrial(
  id: string,
  updates: Partial<DetectedTrial>
): Promise<void> {
  const db = await initDB();
  const existing = await db.get('trials', id);
  if (!existing) return;
  await db.put('trials', { ...existing, ...updates });
}

export async function dismissTrialAlert(id: string): Promise<void> {
  return updateTrial(id, { alertDismissed: true });
}

export async function clearAllTrials(): Promise<void> {
  const db = await initDB();
  const tx = db.transaction('trials', 'readwrite');
  await tx.objectStore('trials').clear();
  await tx.done;
}
