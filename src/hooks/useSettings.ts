"use client";

import { useCallback, useEffect, useState } from "react";

export type ScanPeriod = "6m" | "12m" | "24m" | "all";
export type DateFormat = "DD/MM/YYYY" | "MM/DD/YYYY" | "YYYY-MM-DD";

export interface TrialAlertSettings {
  threeDaysBefore: boolean;
  oneDayBefore: boolean;
  onExpiryDay: boolean;
}

export interface AppSettings {
  displayCurrency: string;
  dateFormat: DateFormat;
  scanPeriod: ScanPeriod;
  trialAlerts: TrialAlertSettings;
}

export interface UseSettingsResult {
  settings: AppSettings;
  updateSetting: <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K] extends object
      ? Partial<AppSettings[K]> | AppSettings[K]
      : AppSettings[K],
  ) => void;
  resetSettings: () => void;
}

const STORAGE_KEY = "leech-settings";

const DEFAULT_SETTINGS: AppSettings = {
  displayCurrency: "USD",
  dateFormat: "DD/MM/YYYY",
  scanPeriod: "12m",
  trialAlerts: {
    threeDaysBefore: true,
    oneDayBefore: true,
    onExpiryDay: true,
  },
};

function safeParseSettings(raw: string | null): AppSettings {
  if (!raw) return DEFAULT_SETTINGS;
  try {
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      trialAlerts: {
        ...DEFAULT_SETTINGS.trialAlerts,
        ...(parsed.trialAlerts ?? {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function persist(settings: AppSettings) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage errors
  }
}

export function useSettings(): UseSettingsResult {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    setSettings(safeParseSettings(raw));
  }, []);

  const updateSetting = useCallback<UseSettingsResult["updateSetting"]>(
    (key, value) => {
      setSettings((prev) => {
        const next: AppSettings = { ...prev };
        if (key === "trialAlerts" && typeof value === "object") {
          next.trialAlerts = {
            ...prev.trialAlerts,
            ...(value as Partial<TrialAlertSettings>),
          };
        } else {
          (next as unknown as Record<string, unknown>)[key] = value;
        }
        persist(next);
        return next;
      });
    },
    [],
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    persist(DEFAULT_SETTINGS);
  }, []);

  return { settings, updateSetting, resetSettings };
}
