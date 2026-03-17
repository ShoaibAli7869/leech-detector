/* ─── useTrials Hook ─────────────────────────────────
 * Centralizes trial state: load, alert checking,
 * periodic re-checks, and CRUD operations.
 * ──────────────────────────────────────────────────── */

"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { DetectedTrial } from "@/lib/trial-detector";
import { getAllTrials, storeTrials, dismissTrialAlert } from "@/lib/trial-db";
import { checkTrialAlerts } from "@/lib/notifications";

export function useTrials() {
  const [trials, setTrials] = useState<DetectedTrial[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadTrials = useCallback(async () => {
    try {
      const all = await getAllTrials();
      // Re-evaluate statuses based on current time
      const now = new Date();
      const updated = all.map((t) => {
        if (!t.trialEndDate) return t;
        const days =
          (new Date(t.trialEndDate).getTime() - now.getTime()) / 864e5;
        let status = t.trialStatus;
        if (status !== "converted") {
          if (days < 0) status = "expired";
          else if (days <= 3) status = "expiring-soon";
          else status = "active";
        }
        return { ...t, trialStatus: status } as DetectedTrial;
      });
      setTrials(updated);
    } catch {
      /* silent */
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTrials();
  }, [loadTrials]);

  // Check alerts on load when trials exist
  useEffect(() => {
    if (trials.length > 0) {
      checkTrialAlerts(trials);
    }
  }, [trials]);

  // Periodic check every hour
  useEffect(() => {
    const interval = setInterval(
      () => {
        checkTrialAlerts(trials);
        loadTrials();
      },
      60 * 60 * 1000,
    );
    return () => clearInterval(interval);
  }, [loadTrials, trials]);

  const activeTrials = useMemo(
    () =>
      trials.filter(
        (t) =>
          !t.alertDismissed &&
          (t.trialStatus === "active" || t.trialStatus === "expiring-soon"),
      ),
    [trials],
  );

  const expiringSoon = useMemo(
    () => activeTrials.filter((t) => t.trialStatus === "expiring-soon"),
    [activeTrials],
  );

  const expired = useMemo(
    () =>
      trials.filter(
        (t) => t.trialStatus === "expired" || t.trialStatus === "converted",
      ),
    [trials],
  );

  const addTrial = useCallback(
    async (trial: DetectedTrial) => {
      await storeTrials([trial]);
      await loadTrials();
    },
    [loadTrials],
  );

  const dismissTrial = useCallback(
    async (id: string) => {
      await dismissTrialAlert(id);
      await loadTrials();
    },
    [loadTrials],
  );

  return {
    trials,
    isLoading,
    activeTrials,
    expiringSoon,
    expired,
    addTrial,
    dismissTrial,
    reload: loadTrials,
    hasActiveTrials: activeTrials.length > 0,
    hasExpiringSoon: expiringSoon.length > 0,
  };
}
