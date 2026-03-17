"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  scanForSubscriptions,
  type ScanProgress,
  type ScanResult,
} from "@/lib/email-scanner";
import { getLastScanInfo } from "@/lib/email-db";
import { GmailApiError } from "@/lib/gmail-api";
import { AlertTriangle, CheckCircle2, RotateCcw, Search } from "lucide-react";

interface ScanButtonProps {
  onScanComplete: (result: ScanResult) => void;
}

export default function ScanButton({ onScanComplete }: ScanButtonProps) {
  const { user, signOut, signIn } = useAuth();
  const [state, setState] = useState<
    "idle" | "scanning" | "complete" | "error"
  >("idle");
  const [progress, setProgress] = useState<ScanProgress | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [lastScan, setLastScan] = useState<{
    date: string;
    count: number;
  } | null>(null);
  const [needsReconnect, setNeedsReconnect] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  // Load last scan info on mount
  useEffect(() => {
    getLastScanInfo()
      .then(setLastScan)
      .catch(() => {});
  }, []);

  // Cancel scan if user logs out mid-scan
  useEffect(() => {
    if (!user && state === "scanning") {
      abortRef.current?.abort();
      setState("idle");
      setProgress(null);
    }
  }, [user, state]);

  const startScan = useCallback(async () => {
    if (!user?.accessToken) return;

    // Abort any previous scan
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setState("scanning");
    setErrorMsg("");
    setNeedsReconnect(false);

    try {
      const scanResult = await scanForSubscriptions(
        user.accessToken,
        (p) => setProgress(p),
        controller.signal,
      );

      if (!controller.signal.aborted) {
        setResult(scanResult);
        setState("complete");
        setLastScan({
          date: scanResult.scanDate,
          count: scanResult.totalFound,
        });
        onScanComplete(scanResult);
      }
    } catch (err) {
      // Ignore abort errors
      if (controller.signal.aborted) {
        setState("idle");
        return;
      }

      setState("error");

      if (err instanceof GmailApiError) {
        if (err.status === 401 || err.status === 403) {
          setErrorMsg(err.message);
          setNeedsReconnect(true);
          signOut();
        } else {
          setErrorMsg(err.message);
        }
      } else {
        setErrorMsg("An unexpected error occurred during scanning.");
      }
    }
  }, [user, signOut, onScanComplete]);

  const handleReconnect = () => {
    setNeedsReconnect(false);
    setErrorMsg("");
    setState("idle");
    signIn();
  };

  // Progress bar percentage
  const getProgressPercent = (): number => {
    if (!progress) return 0;
    if (progress.phase === "searching") {
      return (progress.queriesCompleted / progress.totalQueries) * 50;
    }
    if (progress.phase === "fetching" && progress.emailsTotal > 0) {
      return 50 + (progress.emailsFetched / progress.emailsTotal) * 50;
    }
    if (progress.phase === "complete") return 100;
    return 0;
  };

  const formatDuration = (ms: number): string => {
    if (ms < 1000) return `${Math.round(ms)}ms`;
    return `${(ms / 1000).toFixed(1)}s`;
  };

  const formatDate = (iso: string): string => {
    return new Date(iso).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="glass-card rounded-2xl p-6 md:p-8">
      {/* ── Idle State ───────────────────────────── */}
      {state === "idle" && (
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-2xl mx-auto mb-4 text-accent">
            <Search className="w-7 h-7" />
          </div>

          {lastScan ? (
            <>
              <p className="text-muted-foreground text-sm mb-1">
                Last scanned: {formatDate(lastScan.date)} — {lastScan.count}{" "}
                emails found
              </p>
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Scan Again?
              </h3>
              <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
                Run a fresh scan to find any new subscription emails since your
                last scan.
              </p>
            </>
          ) : (
            <>
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Scan My Email
              </h3>
              <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
                We&apos;ll search your last 12 months of email for subscription
                receipts, billing notifications, and trial alerts.
              </p>
            </>
          )}

          <button
            onClick={startScan}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-accent to-accent-orange text-white font-semibold btn-glow transition-all cursor-pointer"
            id="scan-btn"
          >
            {lastScan ? (
              <RotateCcw className="w-5 h-5" />
            ) : (
              <Search className="w-5 h-5" />
            )}
            {lastScan ? "Scan Again" : "Start Scan"}
          </button>
        </div>
      )}

      {/* ── Scanning State ───────────────────────── */}
      {state === "scanning" && progress && (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-3 h-3 rounded-full bg-accent animate-pulse" />
            <h3 className="text-lg font-semibold text-foreground">
              Scanning...
            </h3>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mb-4">
            <div
              className="h-full bg-gradient-to-r from-accent to-accent-orange rounded-full transition-all duration-300"
              style={{ width: `${getProgressPercent()}%` }}
            />
          </div>

          {/* Phase info */}
          <div className="space-y-1 text-sm">
            {progress.phase === "searching" && (
              <>
                <p className="text-foreground font-medium">
                  Searching: {progress.currentQuery}
                </p>
                <p className="text-muted-foreground">
                  Query {progress.queriesCompleted + 1} of{" "}
                  {progress.totalQueries}
                  {progress.emailsFound > 0 &&
                    ` — Found ${progress.emailsFound} emails so far`}
                </p>
              </>
            )}
            {progress.phase === "fetching" && (
              <>
                <p className="text-foreground font-medium">
                  Downloading email content...
                </p>
                <p className="text-muted-foreground">
                  Fetching {progress.emailsFetched} of {progress.emailsTotal}{" "}
                  emails
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* ── Complete State ───────────────────────── */}
      {state === "complete" && result && (
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-2xl mx-auto mb-4 text-green-500">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-2">
            Scan Complete!
          </h3>
          <p className="text-muted-foreground text-sm mb-1">
            Found{" "}
            <span className="text-foreground font-medium">
              {result.totalFound}
            </span>{" "}
            subscription-related emails in{" "}
            <span className="text-foreground font-medium">
              {formatDuration(result.scanDurationMs)}
            </span>
          </p>
          {result.skipped > 0 && (
            <p className="text-muted text-xs mb-4">
              {result.skipped} email{result.skipped > 1 ? "s" : ""}{" "}
              couldn&apos;t be loaded
            </p>
          )}
          <button
            onClick={() => setState("idle")}
            className="inline-flex items-center gap-1.5 text-accent hover:text-accent-hover text-sm font-medium transition-colors mt-2 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Scan again
          </button>
        </div>
      )}

      {/* ── Error State ──────────────────────────── */}
      {state === "error" && (
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-2xl mx-auto mb-4 text-accent">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-2">
            Scan Failed
          </h3>
          <p className="text-muted-foreground text-sm mb-4">{errorMsg}</p>
          {needsReconnect ? (
            <button
              onClick={handleReconnect}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-accent to-accent-orange text-white font-semibold btn-glow transition-all cursor-pointer"
            >
              Reconnect Gmail
            </button>
          ) : (
            <button
              onClick={() => {
                setState("idle");
                setErrorMsg("");
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-accent to-accent-orange text-white font-semibold btn-glow transition-all cursor-pointer"
            >
              Try Again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
