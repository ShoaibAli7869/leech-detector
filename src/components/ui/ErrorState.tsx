"use client";

import React from "react";

interface ErrorStateProps {
  message: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

/**
 * ErrorState
 *
 * A compact, inline-friendly error display for non-fatal UI sections.
 * Uses orange/red accents and works in dark mode via Tailwind classes.
 */
export default function ErrorState({
  message,
  description,
  onRetry,
  retryLabel = "Retry",
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      aria-live="polite"
      className="inline-block w-full max-w-full rounded-lg border border-orange-400/20 bg-orange-50/60 dark:bg-slate-900/40 p-3 text-sm text-left"
    >
      <div className="flex items-start gap-3">
        <div
          aria-hidden="true"
          className="flex h-8 w-8 items-center justify-center rounded-md bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300"
        >
          <span className="text-lg">⚠️</span>
        </div>

        <div className="flex-1">
          <div className="font-medium text-orange-800 dark:text-orange-200">
            {message}
          </div>

          {description && (
            <div className="mt-1 text-xs text-orange-800/80 dark:text-orange-200/70">
              {description}
            </div>
          )}
        </div>
      </div>

      {onRetry && (
        <div className="mt-3">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-md bg-orange-600 px-3 py-1 text-xs font-medium text-white shadow-sm hover:bg-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-300"
          >
            {retryLabel}
          </button>
        </div>
      )}
    </div>
  );
}
