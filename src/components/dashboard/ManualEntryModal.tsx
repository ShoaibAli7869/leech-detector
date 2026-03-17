"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { DetectedSubscription } from "@/lib/subscription-matcher";
import type { ServiceCategory } from "@/data/known-services";
import { CATEGORY_CONFIG } from "@/data/known-services";
import { CURRENCIES } from "@/lib/currencies";
import { X } from "lucide-react";

interface ManualEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (sub: DetectedSubscription) => void;
}

const CATEGORIES = Object.entries(CATEGORY_CONFIG)
  .map(([key, val]) => ({ value: key, label: val.label }))
  .sort((a, b) => a.label.localeCompare(b.label));

export default function ManualEntryModal({
  isOpen,
  onClose,
  onAdd,
}: ManualEntryModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ServiceCategory>("other");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [frequency, setFrequency] = useState<"monthly" | "yearly" | "weekly">(
    "monthly",
  );
  const [status, setStatus] = useState<"active" | "trial" | "cancelled">(
    "active",
  );
  const [startDate, setStartDate] = useState("");
  const [notes, setNotes] = useState("");
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  const handleSubmit = useCallback(() => {
    if (!name.trim() || !amount.trim()) return;
    const amt = parseFloat(amount) || 0;
    let normalized = amt;
    if (frequency === "yearly") normalized = Math.round((amt / 12) * 100) / 100;
    else if (frequency === "weekly")
      normalized = Math.round(amt * 4.33 * 100) / 100;

    const now = new Date().toISOString();
    const sub: DetectedSubscription = {
      id: `manual-${Date.now()}`,
      serviceId: null,
      serviceName: name.trim(),
      category,
      logoUrl: "✏️",
      status,
      detectedAmount: amt,
      detectedCurrency: currency,
      billingFrequency: frequency,
      normalizedMonthlyAmount: normalized,
      firstSeenDate: startDate || now,
      lastChargeDate: startDate || now,
      nextExpectedCharge: null,
      matchConfidence: "high",
      matchMethod: "manual",
      senderDomain: "",
      senderEmail: "",
      relatedEmailIds: [],
      emailCount: 0,
      cancellationUrl: null,
      cancellationDifficulty: null,
      cancellationNotes: null,
      isHidden: false,
      userNotes: notes,
    };
    onAdd(sub);
    // Reset
    setName("");
    setAmount("");
    setNotes("");
    setStartDate("");
    setCategory("other");
    setCurrency("USD");
    setFrequency("monthly");
    setStatus("active");
    onClose();
  }, [
    name,
    amount,
    currency,
    frequency,
    status,
    category,
    startDate,
    notes,
    onAdd,
    onClose,
  ]);

  if (!isOpen) return null;

  return (
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div
        className="w-full max-w-md rounded-2xl border border-border bg-[#0e0e12] shadow-2xl overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="text-foreground font-semibold text-lg">
            Add a Subscription
          </h2>
          <button
            onClick={onClose}
            className="text-muted hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <div className="p-5 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-muted-foreground text-xs font-medium mb-1">
              Service Name *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm focus:outline-none focus:border-accent/40 placeholder:text-muted"
              placeholder="e.g. Netflix, Spotify"
              autoFocus
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-muted-foreground text-xs font-medium mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ServiceCategory)}
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm cursor-pointer focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {/* Amount + Currency */}
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <div>
              <label className="block text-muted-foreground text-xs font-medium mb-1">
                Amount *
              </label>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                type="number"
                step="0.01"
                min="0"
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm focus:outline-none focus:border-accent/40 placeholder:text-muted"
                placeholder="9.99"
              />
            </div>
            <div>
              <label className="block text-muted-foreground text-xs font-medium mb-1">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm cursor-pointer focus:outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Frequency */}
          <div>
            <label className="block text-muted-foreground text-xs font-medium mb-1">
              Billing Frequency
            </label>
            <div className="flex gap-3">
              {(["monthly", "yearly", "weekly"] as const).map((f) => (
                <label
                  key={f}
                  className="flex items-center gap-1.5 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="freq"
                    checked={frequency === f}
                    onChange={() => setFrequency(f)}
                    className="accent-orange-500"
                  />
                  <span className="text-foreground text-sm capitalize">
                    {f}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-muted-foreground text-xs font-medium mb-1">
              Status
            </label>
            <div className="flex gap-3">
              {(["active", "trial", "cancelled"] as const).map((s) => (
                <label
                  key={s}
                  className="flex items-center gap-1.5 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="status"
                    checked={status === s}
                    onChange={() => setStatus(s)}
                    className="accent-orange-500"
                  />
                  <span className="text-foreground text-sm capitalize">
                    {s}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-muted-foreground text-xs font-medium mb-1">
              Start Date <span className="text-muted">(optional)</span>
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm focus:outline-none focus:border-accent/40"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-muted-foreground text-xs font-medium mb-1">
              Notes <span className="text-muted">(optional)</span>
            </label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm focus:outline-none focus:border-accent/40 placeholder:text-muted"
              placeholder="Any notes about this subscription"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 p-5 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-white/5 text-muted-foreground text-sm cursor-pointer hover:text-foreground transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!name.trim() || !amount.trim()}
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 transition-all"
          >
            Add Subscription
          </button>
        </div>
      </div>
    </div>
  );
}
