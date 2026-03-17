"use client";

import React from "react";
import Link from "next/link";

type Props = {
  children: React.ReactNode;
  fallback?: React.ReactNode;
};

type State = {
  hasError: boolean;
  error: Error | null;
};

export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error: Error): State {
    // Update state so the next render shows the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Log to console — replace or extend with a monitoring call if desired.
    // Keep logs minimal; do not include sensitive user data.
    // eslint-disable-next-line no-console
    console.error("ErrorBoundary caught an error:", error, info);
  }

  handleReset() {
    // Reset local error state so children can attempt to render again.
    this.setState({ hasError: false, error: null });
  }

  renderFallback() {
    const { fallback } = this.props;
    const { error } = this.state;

    if (fallback) return fallback;

    return (
      <div
        role="alert"
        aria-live="assertive"
        className="mx-auto max-w-lg rounded-2xl border border-rose-600/20 bg-rose-50/60 dark:bg-slate-900/50 p-6 text-center"
      >
        <div className="text-4xl">😵</div>

        <h2 className="mt-3 text-lg font-semibold text-rose-900 dark:text-rose-100">
          Something went wrong
        </h2>

        <p className="mt-2 text-sm text-rose-800/90 dark:text-rose-100/80">
          An unexpected error occurred. Your data is safe in your browser.
        </p>

        {error && (
          <pre className="mt-3 w-full overflow-x-auto rounded bg-rose-100/60 dark:bg-slate-900/20 p-3 text-left text-xs text-rose-900 dark:text-rose-100">
            Error: {error.message}
          </pre>
        )}

        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            onClick={this.handleReset}
            className="rounded-md bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-300"
            aria-label="Try again"
          >
            Try Again
          </button>

          <Link
            href="/"
            className="inline-flex items-center rounded-md border border-rose-300/40 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 dark:text-rose-200"
          >
            Go to Home
          </Link>
        </div>
      </div>
    );
  }

  render() {
    if (this.state.hasError) {
      return this.renderFallback();
    }

    return this.props.children;
  }
}
