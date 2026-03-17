"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import type { DetectedSubscription } from "@/lib/subscription-matcher";
import type { ServiceCategory } from "@/data/known-services";
import { CATEGORY_CONFIG } from "@/data/known-services";
import { CURRENCIES } from "@/lib/currencies";
import { AlertTriangle, X } from "lucide-react";

interface EditSubscriptionModalProps {
  isOpen: boolean;
  subscription: DetectedSubscription | null;
  onClose: () => void;
  onSave: (id: string, updates: Partial<DetectedSubscription>) => void;
}

const CATEGORIES = Object.entries(CATEGORY_CONFIG)
  .map(([key, val]) => ({ value: key, label: val.label }))
  .sort((a, b) => a.label.localeCompare(b.label));

export default function EditSubscriptionModal({
  isOpen,
  subscription,
  onClose,
  onSave,
}: EditSubscriptionModalProps) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ServiceCategory>("other");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [frequency, setFrequency] = useState<
    "monthly" | "yearly" | "weekly" | "unknown"
  >("monthly");
  const [status, setStatus] = useState<
    "active" | "trial" | "cancelled" | "unknown"
  >("active");
  const [notes, setNotes] = useState("");
  const overlayRef = useRef<HTMLDivElement>(null);
  const amountRef = useRef<HTMLInputElement>(null);

  // Populate from subscription
  useEffect(() => {
    if (!subscription) return;
    setName(subscription.serviceName);
    setCategory((subscription.category as ServiceCategory) || "other");
    setAmount(subscription.detectedAmount?.toString() ?? "");
    setCurrency(subscription.detectedCurrency || "USD");
    setFrequency(subscription.billingFrequency);
    setStatus(subscription.status);
    setNotes(subscription.userNotes || "");
  }, [subscription]);

  // Focus amount if missing
  useEffect(() => {
    if (
      isOpen &&
      subscription &&
      (!subscription.detectedAmount || subscription.detectedAmount === 0)
    ) {
      setTimeout(() => amountRef.current?.focus(), 100);
    }
  }, [isOpen, subscription]);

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

  const handleSave = useCallback(() => {
    if (!subscription) return;
    const amt = parseFloat(amount) || 0;
    onSave(subscription.id, {
      serviceName: name.trim() || subscription.serviceName,
      category,
      detectedAmount: amt || null,
      detectedCurrency: currency,
      billingFrequency: frequency,
      status,
      userNotes: notes,
    });
    onClose();
  }, [
    subscription,
    name,
    category,
    amount,
    currency,
    frequency,
    status,
    notes,
    onSave,
    onClose,
  ]);

  if (!isOpen || !subscription) return null;

  const isMissingAmount =
    !subscription.detectedAmount || subscription.detectedAmount === 0;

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
            Edit Subscription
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
              Service Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm focus:outline-none focus:border-accent/40"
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
                Amount
              </label>
              <input
                ref={amountRef}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                type="number"
                step="0.01"
                min="0"
                className={`w-full px-3 py-2 rounded-lg bg-white/5 border text-foreground text-sm focus:outline-none focus:border-accent/40 ${
                  isMissingAmount ? "border-amber-500/50" : "border-border"
                }`}
                placeholder="Enter amount"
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

          {/* Missing amount warning */}
          {isMissingAmount && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p className="text-amber-200/80 text-xs leading-relaxed">
                We couldn&apos;t detect the amount from your emails. The bill
                amount may be in a PDF attachment we can&apos;t read. Please
                enter your monthly bill amount above.
              </p>
            </div>
          )}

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
                    name="edit-freq"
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
            <div className="flex gap-3 flex-wrap">
              {(["active", "trial", "cancelled", "unknown"] as const).map(
                (s) => (
                  <label
                    key={s}
                    className="flex items-center gap-1.5 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="edit-status"
                      checked={status === s}
                      onChange={() => setStatus(s)}
                      className="accent-orange-500"
                    />
                    <span className="text-foreground text-sm capitalize">
                      {s}
                    </span>
                  </label>
                ),
              )}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-muted-foreground text-xs font-medium mb-1">
              Notes
            </label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-border text-foreground text-sm focus:outline-none focus:border-accent/40 placeholder:text-muted"
              placeholder="Any notes"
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
            onClick={handleSave}
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-semibold cursor-pointer hover:brightness-110 transition-all"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
