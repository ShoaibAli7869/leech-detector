/* ─── Browser Notification System ────────────────────
 * Alerts users about expiring trials.
 * Only works while the tab is open.
 * ──────────────────────────────────────────────────── */

import { getActiveTrials } from './trial-db';
import { formatCurrency } from './currencies';

export function supportsNotifications(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!supportsNotifications()) return 'denied';
  return await Notification.requestPermission();
}

export function getNotificationPermission(): NotificationPermission {
  if (!supportsNotifications()) return 'denied';
  return Notification.permission;
}

export function showNotification(title: string, options?: {
  body?: string;
  icon?: string;
  tag?: string;
  onClick?: () => void;
}): void {
  if (getNotificationPermission() !== 'granted') return;
  const notification = new Notification(title, {
    body: options?.body,
    icon: options?.icon ?? '/favicon.ico',
    tag: options?.tag,
  });
  if (options?.onClick) {
    notification.onclick = () => {
      window.focus();
      options.onClick?.();
      notification.close();
    };
  }
}

export async function checkTrialAlerts(): Promise<void> {
  const trials = await getActiveTrials();
  const now = new Date();

  for (const trial of trials) {
    if (trial.alertDismissed || !trial.trialEndDate) continue;

    const daysUntilEnd = Math.ceil(
      (new Date(trial.trialEndDate).getTime() - now.getTime()) / 864e5
    );

    const priceStr = trial.postTrialAmount
      ? formatCurrency(trial.postTrialAmount, trial.postTrialCurrency)
      : 'the subscription fee';

    if (daysUntilEnd <= 0) {
      showNotification(`⚠️ Trial Expired: ${trial.serviceName}`, {
        body: `Your free trial has ended. You may be charged ${priceStr}.`,
        tag: `trial-expired-${trial.id}`,
      });
    } else if (daysUntilEnd === 1) {
      showNotification(`🔔 Trial Ends Tomorrow: ${trial.serviceName}`, {
        body: `Cancel before tomorrow to avoid being charged ${priceStr}.`,
        tag: `trial-1day-${trial.id}`,
      });
    } else if (daysUntilEnd <= 3) {
      showNotification(`⏰ Trial Ending Soon: ${trial.serviceName}`, {
        body: `${daysUntilEnd} days left on your free trial.`,
        tag: `trial-3day-${trial.id}`,
      });
    }
  }
}
