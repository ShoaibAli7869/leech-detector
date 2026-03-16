"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  getAllSubscriptions,
  storeSubscriptions,
  updateSubscription as dbUpdate,
  hideSubscription as dbHide,
  deleteSubscription as dbDelete,
  clearAllSubscriptions,
} from "@/lib/subscription-db";
import type { DetectedSubscription } from "@/lib/subscription-matcher";
import type { ServiceCategory } from "@/data/known-services";
import { detectPrimaryCurrency } from "@/lib/currencies";

export interface CategoryBreakdown {
  category: string;
  label: string;
  count: number;
  total: number;
}

export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState<DetectedSubscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const subs = await getAllSubscriptions();
      setSubscriptions(subs);
    } catch { /* silent */ }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  /* ─── Derived values ────────────────────────────────── */
  const activeSubscriptions = useMemo(
    () => subscriptions.filter(s => s.status === "active" && !s.isHidden),
    [subscriptions]
  );

  const needsInput = useMemo(
    () => activeSubscriptions.filter(s => !s.detectedAmount || s.detectedAmount === 0),
    [activeSubscriptions]
  );

  const withAmounts = useMemo(
    () => activeSubscriptions.filter(s => s.detectedAmount && s.detectedAmount > 0),
    [activeSubscriptions]
  );

  const monthlyTotal = useMemo(
    () => withAmounts.reduce((sum, s) => sum + (s.normalizedMonthlyAmount || 0), 0),
    [withAmounts]
  );

  const yearlyTotal = monthlyTotal * 12;
  const dailyCost = yearlyTotal / 365;

  const primaryCurrency = useMemo(
    () => detectPrimaryCurrency(activeSubscriptions.map(s => s.detectedCurrency)),
    [activeSubscriptions]
  );

  const byCategory = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const sub of activeSubscriptions) {
      const cat = sub.category || "other";
      const prev = map.get(cat) ?? { count: 0, total: 0 };
      map.set(cat, {
        count: prev.count + 1,
        total: prev.total + (sub.normalizedMonthlyAmount || 0),
      });
    }
    return map;
  }, [activeSubscriptions]);

  /* ─── Actions ────────────────────────────────────────── */
  const addSubscription = useCallback(async (sub: DetectedSubscription) => {
    await storeSubscriptions([sub]);
    await load();
  }, [load]);

  const editSubscription = useCallback(async (id: string, updates: Partial<DetectedSubscription>) => {
    if (updates.detectedAmount !== undefined || updates.billingFrequency !== undefined) {
      const existing = subscriptions.find(s => s.id === id);
      const amount = updates.detectedAmount ?? existing?.detectedAmount ?? 0;
      const freq = updates.billingFrequency ?? existing?.billingFrequency ?? "monthly";
      if (freq === "yearly") updates.normalizedMonthlyAmount = Math.round((amount / 12) * 100) / 100;
      else if (freq === "weekly") updates.normalizedMonthlyAmount = Math.round(amount * 4.33 * 100) / 100;
      else updates.normalizedMonthlyAmount = amount;
    }
    await dbUpdate(id, updates);
    await load();
  }, [subscriptions, load]);

  const hideSub = useCallback(async (id: string) => {
    await dbHide(id);
    await load();
  }, [load]);

  const deleteSub = useCallback(async (id: string) => {
    await dbDelete(id);
    await load();
  }, [load]);

  const clearAll = useCallback(async () => {
    await clearAllSubscriptions();
    await load();
  }, [load]);

  const replaceAll = useCallback(async (subs: DetectedSubscription[]) => {
    await clearAllSubscriptions();
    await storeSubscriptions(subs);
    await load();
  }, [load]);

  return {
    subscriptions, isLoading,
    activeSubscriptions, needsInput, withAmounts,
    monthlyTotal, yearlyTotal, dailyCost, primaryCurrency, byCategory,
    addSubscription, editSubscription, hideSubscription: hideSub, deleteSubscription: deleteSub,
    clearAll, replaceAll, reload: load,
  };
}
