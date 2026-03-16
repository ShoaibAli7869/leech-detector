"use client";

import { useState, useEffect } from "react";
import {
  supportsNotifications,
  getNotificationPermission,
  requestNotificationPermission,
} from "@/lib/notifications";

export default function NotificationBanner() {
  const [show, setShow] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!supportsNotifications()) return;
    const dismissed = localStorage.getItem("leech-notif-dismissed");
    if (dismissed === "1") return;
    if (getNotificationPermission() === "default") {
      setShow(true);
    }
  }, []);

  const handleEnable = async () => {
    const result = await requestNotificationPermission();
    setShow(false);
    if (result === "granted") {
      setToast("✅ Notifications enabled");
      setTimeout(() => setToast(null), 3000);
    }
  };

  const handleDismiss = () => {
    setShow(false);
    localStorage.setItem("leech-notif-dismissed", "1");
  };

  if (!show && !toast) return null;

  return (
    <>
      {show && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3 mb-4 flex items-center justify-between gap-3 flex-wrap">
          <p className="text-amber-200/80 text-sm">
            🔔 Get alerts before free trials charge you.
          </p>
          <div className="flex items-center gap-2">
            <button onClick={handleEnable}
              className="px-4 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400 text-xs font-semibold cursor-pointer hover:bg-amber-500/25 transition-colors">
              Enable Notifications
            </button>
            <button onClick={handleDismiss}
              className="text-muted-foreground hover:text-foreground text-xs cursor-pointer transition-colors">
              Not now ✕
            </button>
          </div>
        </div>
      )}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-sm font-medium animate-fade-in">
          {toast}
        </div>
      )}
    </>
  );
}
