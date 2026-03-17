/* ─── Browser Notification System ────────────────────
 * Alerts users about expiring trials.
 * Only works while the tab is open.
 * Browser-only; no server calls.
 * ──────────────────────────────────────────────────── */

import { formatCurrency } from "./currencies";
import type { DetectedTrial } from "./trial-detector";

export function supportsNotifications(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

/**
 * Requests notification permission from the user.
 * Returns a Promise that resolves to 'granted', 'denied', or 'default'.
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!supportsNotifications()) return "denied";
  try {
    // Modern browsers return a Promise
    // Some older implementations accept a callback — handle both.
    const p = Notification.requestPermission();
    if (p instanceof Promise) {
      return await p;
    }
    // Fallback for callback-style
    return await new Promise<NotificationPermission>((resolve) => {
      Notification.requestPermission((perm: NotificationPermission) =>
        resolve(perm),
      );
    });
  } catch {
    // If anything goes wrong, return current permission or 'denied'
    return supportsNotifications() ? Notification.permission : "denied";
  }
}

/**
 * Returns the current notification permission status.
 */
export function getNotificationPermission(): NotificationPermission {
  if (!supportsNotifications()) return "denied";
  return Notification.permission;
}

export interface ShowNotificationOptions {
  body?: string;
  icon?: string;
  tag?: string;
  onClick?: () => void;
}

/**
 * Shows a system notification if permission is granted.
 * Supports an optional onClick callback.
 */
export function showNotification(
  title: string,
  options?: ShowNotificationOptions,
): void {
  if (!supportsNotifications()) return;
  if (Notification.permission !== "granted") return;

  try {
    const notif = new Notification(title, {
      body: options?.body,
      icon: options?.icon ?? "/favicon.ico",
      tag: options?.tag,
    });

    if (options?.onClick) {
      notif.onclick = (ev) => {
        try {
          options.onClick?.();
        } catch {
          // ignore callback errors
        }
        try {
          if (typeof window !== "undefined" && window.focus) window.focus();
        } catch {}
        // Close notification after click
        try {
          notif.close();
        } catch {}
      };
    }
  } catch {
    // Creating a notification may throw in some environments; ignore.
  }
}

/**
 * checkTrialAlerts(trials)
 *
 * - Iterates provided trials (no network or DB access).
 * - Only processes non-dismissed trials with a trialEndDate and status 'active' or 'expiring-soon'.
 * - Shows a notification depending on days until end:
 *   <=0: expired
 *   1: ends tomorrow
 *   2-3: ending soon
 *
 * Uses a tag that includes trial id and days-left to reduce duplicates.
 */
export function checkTrialAlerts(trials: DetectedTrial[]): void {
  if (!supportsNotifications()) return;
  if (Notification.permission !== "granted") return;

  const now = new Date();
  // Normalize to midnight for date-only comparisons
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  for (const t of trials) {
    if (t.alertDismissed) continue;
    if (!t.trialEndDate) continue;
    if (!(t.trialStatus === "active" || t.trialStatus === "expiring-soon"))
      continue;

    const end = new Date(t.trialEndDate + "T00:00:00");
    const endDateOnly = new Date(
      end.getFullYear(),
      end.getMonth(),
      end.getDate(),
    );
    const diffMs = endDateOnly.getTime() - today.getTime();
    const daysUntilEnd = Math.ceil(diffMs / (24 * 60 * 60 * 1000));

    let title: string | null = null;
    let body: string | undefined;

    // Compose price/cancellation info if available
    if (t.postTrialAmount != null) {
      try {
        body = `Post-trial: ${formatCurrency(t.postTrialAmount, t.postTrialCurrency || "USD")}`;
      } catch {
        body = `Post-trial: ${t.postTrialAmount} ${t.postTrialCurrency || "USD"}`;
      }
    }

    if (t.cancellationUrl) {
      body = body
        ? `${body}\nCancel: ${t.cancellationUrl}`
        : `Cancel: ${t.cancellationUrl}`;
    }

    if (daysUntilEnd <= 0) {
      title = `⚠️ Trial Expired: ${t.serviceName}`;
      body = body ?? `Your free trial has ended for ${t.serviceName}.`;
    } else if (daysUntilEnd === 1) {
      title = `🔔 Trial Ends Tomorrow: ${t.serviceName}`;
      body = body ?? `Your free trial ends tomorrow.`;
    } else if (daysUntilEnd >= 2 && daysUntilEnd <= 3) {
      title = `⏰ Trial Ending Soon: ${t.serviceName} — ${daysUntilEnd} days left`;
      body = body ?? `${daysUntilEnd} days left on your free trial.`;
    }

    if (!title) continue;

    const tag = `trial-alert-${t.id}-${Math.max(0, daysUntilEnd)}`;

    showNotification(title, {
      body,
      tag,
      onClick: () => {
        try {
          if (typeof window !== "undefined" && window.focus) window.focus();
        } catch {}
      },
    });
  }
}
