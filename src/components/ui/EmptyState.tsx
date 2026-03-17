"use client";

import React from "react";
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  /**
   * Can be a LucideIcon component or a ReactNode (emoji, string, etc.)
   */
  icon?: LucideIcon | React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export default function EmptyState({
  icon: IconOrNode = "✨",
  title,
  description,
  actionLabel,
  onAction,
  compact = false,
}: EmptyStateProps) {
  const containerClasses = [
    "flex w-full flex-col items-center justify-center text-center",
    "border border-border bg-card/50 shadow-sm hover:bg-card/80 transition-all",
    compact ? "gap-3 rounded-xl p-6" : "gap-4 rounded-2xl p-8",
  ].join(" ");

  const iconWrapperClasses = [
    "flex items-center justify-center rounded-full bg-accent/10 text-accent ring-accent/5",
    compact ? "h-10 w-10 ring-4" : "h-14 w-14 ring-8",
  ].join(" ");

  const titleClasses = compact
    ? "text-sm font-semibold text-foreground"
    : "text-lg font-semibold text-foreground";

  const descClasses = compact
    ? "max-w-xs text-xs text-muted-foreground leading-relaxed"
    : "max-w-md text-sm text-muted-foreground leading-relaxed";

  const buttonClasses = [
    "inline-flex items-center gap-2 rounded-lg bg-accent font-medium text-white shadow-sm transition-all",
    "hover:bg-accent/90 hover:shadow active:scale-95 focus:outline-none focus:ring-2 focus:ring-accent/30",
    compact ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm",
  ].join(" ");

  // Helper to determine if the passed icon is a renderable component (Function or Object/ForwardRef)
  // vs a ReactNode (string, element instance, null, etc.)
  const isComponent = (thing: any): thing is React.ElementType => {
    if (!thing) return false;
    // It is a function component
    if (typeof thing === "function") return true;
    // It is an object component (like forwardRef), but NOT a React Element instance (like <div />)
    if (
      typeof thing === "object" &&
      !React.isValidElement(thing) &&
      !Array.isArray(thing)
    ) {
      // It's likely a forwardRef component or similar object-based component
      return true;
    }
    return false;
  };

  return (
    <div className={containerClasses} role="status" aria-live="polite">
      <div className={iconWrapperClasses} aria-hidden="true">
        {isComponent(IconOrNode) ? (
          // It's a component (like a Lucide Icon)
          React.createElement(IconOrNode, {
            className: compact ? "h-5 w-5" : "h-7 w-7",
          })
        ) : (
          // It's a node (string/emoji)
          <span className={compact ? "text-xl" : "text-3xl"}>
            {IconOrNode as React.ReactNode}
          </span>
        )}
      </div>

      <div className="space-y-1">
        <h3 className={titleClasses}>{title}</h3>
        <p className={descClasses}>{description}</p>
      </div>

      {onAction && actionLabel && (
        <div className={compact ? "mt-2" : "mt-4"}>
          <button type="button" onClick={onAction} className={buttonClasses}>
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}
