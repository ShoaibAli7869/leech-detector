"use client";

import { useState, useEffect, useCallback } from "react";
import type { DetectedTrial } from "@/lib/trial-detector";
import { CURRENCIES } from "@/lib/currencies";
import { X } from "lucide-react";

interface AddTrialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (trial: DetectedTrial) => void;
}

export default function AddTrialModal({
  isOpen,
  onClose,
  onAdd,
}: AddTrialModalProps) {
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [durationDays, setDurationDays] = useState("7");
  const [endDate, setEndDate] = useState("");
  const [useDuration, setUseDuration] = useState(true);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [frequency, setFrequency] = useState<
    "monthly" | "yearly" | "weekly" | "unknown"
  >("monthly");
  const [cancelUrl, setCancelUrl] = useState("");
  const [notes, setNotes] = useState("");

  // Auto-calculate end date from duration
  useEffect(() => {
    if (useDuration && startDate && durationDays) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + parseInt(durationDays) || 0);
      setEndDate(d.toISOString().split("T")[0]);
    }
  }, [useDuration, startDate, durationDays]);

  // Auto-calculate duration from end date
  useEffect(() => {
    if (!useDuration && startDate && endDate) {
      const diff = Math.round(
        (new Date(endDate).getTime() - new Date(startDate).getTime()) / 864e5,
      );
      if (diff > 0) setDurationDays(String(diff));
    }
  }, [useDuration, startDate, endDate]);

  // Body scroll lock + ESC
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  const handleSubmit = useCallback(() => {
    if (!name.trim() || !startDate) return;

    const endDateISO = endDate ? new Date(endDate).toISOString() : null;
    const dur = parseInt(durationDays) || null;
    const parsedAmount = parseFloat(amount) || null;
    const now = new Date();
    const id = `trial-manual-${Date.now()}`;

    // Determine status
    let status: DetectedTrial["trialStatus"] = "unknown";
    if (endDateISO) {
      const days = (new Date(endDateISO).getTime() - now.getTime()) / 864e5;
      if (days < 0) status = "expired";
      else if (days <= 3) status = "expiring-soon";
      else status = "active";
    }

    // Alert dates
    const alertDates: string[] = [];
    if (endDateISO) {
      for (const d of [3, 1, 0]) {
        const dt = new Date(endDateISO);
        dt.setDate(dt.getDate() - d);
        if (dt > now) alertDates.push(dt.toISOString());
      }
    }

    const trial: DetectedTrial = {
      id,
      serviceName: name.trim(),
      serviceId: null,
      senderDomain: "",
      senderEmail: "",
      trialStartDate: new Date(startDate).toISOString(),
      trialEndDate: endDateISO,
      trialDurationDays: dur,
      postTrialAmount: parsedAmount,
      postTrialCurrency: currency,
      postTrialFrequency: frequency,
      trialStatus: status,
      alertDismissed: false,
      alertDates,
      sourceEmailIds: [],
      confidence: "high",
      cancellationUrl: cancelUrl.trim() || null,
      cancellationGuideExists: false,
    };

    onAdd(trial);
    // Reset
    setName("");
    setAmount("");
    setCancelUrl("");
    setNotes("");
    setDurationDays("7");
    setUseDuration(true);
    onClose();
  }, [
    name,
    startDate,
    endDate,
    durationDays,
    amount,
    currency,
    frequency,
    cancelUrl,
    onAdd,
    onClose,
  ]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative glass-card rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-foreground font-bold text-lg">
            Add a Free Trial
          </h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="text-muted-foreground text-xs font-medium block mb-1">
              Service Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Adobe Creative Cloud"
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm placeholder:text-muted focus:outline-none focus:border-accent/40"
            />
          </div>

          {/* Start date */}
          <div>
            <label className="text-muted-foreground text-xs font-medium block mb-1">
              Trial Start Date <span className="text-red-400">*</span>
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm focus:outline-none focus:border-accent/40"
            />
          </div>

          {/* Duration OR end date */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={useDuration}
                  onChange={() => setUseDuration(true)}
                  className="accent-accent"
                />
                <span className="text-muted-foreground text-xs">Duration</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={!useDuration}
                  onChange={() => setUseDuration(false)}
                  className="accent-accent"
                />
                <span className="text-muted-foreground text-xs">End Date</span>
              </label>
            </div>
            {useDuration ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  min="1"
                  className="w-24 px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm focus:outline-none focus:border-accent/40"
                />
                <span className="text-muted-foreground text-xs">days</span>
              </div>
            ) : (
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm focus:outline-none focus:border-accent/40"
              />
            )}
          </div>

          {/* Pricing */}
          <div>
            <label className="text-muted-foreground text-xs font-medium block mb-1">
              Price After Trial (optional)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="9.99"
                step="0.01"
                min="0"
                className="flex-1 px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm placeholder:text-muted focus:outline-none focus:border-accent/40"
              />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="px-2 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm cursor-pointer focus:outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
              <select
                value={frequency}
                onChange={(e) =>
                  setFrequency(e.target.value as typeof frequency)
                }
                className="px-2 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm cursor-pointer focus:outline-none"
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
          </div>

          {/* Cancel URL */}
          <div>
            <label className="text-muted-foreground text-xs font-medium block mb-1">
              Cancellation URL (optional)
            </label>
            <input
              type="url"
              value={cancelUrl}
              onChange={(e) => setCancelUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm placeholder:text-muted focus:outline-none focus:border-accent/40"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-muted-foreground text-sm cursor-pointer hover:text-foreground transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={!name.trim() || !startDate}
              className="px-6 py-2 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-semibold cursor-pointer hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Add Trial
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
