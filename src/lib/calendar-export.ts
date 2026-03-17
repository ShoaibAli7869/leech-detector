/* ─── Calendar Export (.ics) ─────────────────────────
 * Generate iCal files for trial expirations.
 * Everything runs in the browser — no server.
 * ──────────────────────────────────────────────────── */

import type { DetectedTrial } from "./trial-detector";

function fmtDateVal(d: Date): string {
  return d.toISOString().split("T")[0].replace(/-/g, "");
}

function nextDay(d: Date): Date {
  const n = new Date(d);
  n.setDate(n.getDate() + 1);
  return n;
}

function escapeIcs(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

export function generateTrialCalendarEvent(trial: DetectedTrial): string {
  if (!trial.trialEndDate) return "";
  const endDate = new Date(trial.trialEndDate);
  const uid = `trial-${trial.id}@leechdetector.com`;

  const postTrialInfo = trial.postTrialAmount
    ? `You will be charged ${trial.postTrialCurrency} ${trial.postTrialAmount}/${trial.postTrialFrequency}.`
    : "You may be charged the subscription fee.";

  const cancelNote = trial.cancellationUrl
    ? `\\nCancel here: ${trial.cancellationUrl}`
    : "";

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Leech Detector//Trial Alert//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTART;VALUE=DATE:${fmtDateVal(endDate)}`,
    `DTEND;VALUE=DATE:${fmtDateVal(nextDay(endDate))}`,
    `SUMMARY:⚠️ Trial Ending: ${escapeIcs(trial.serviceName)}`,
    `DESCRIPTION:${escapeIcs(`Your free trial of ${trial.serviceName} ends today. ${postTrialInfo}\\nCancel now to avoid charges.${cancelNote}`)}`,
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:Trial ending tomorrow: ${escapeIcs(trial.serviceName)}`,
    "END:VALARM",
    "BEGIN:VALARM",
    "TRIGGER:-P3D",
    "ACTION:DISPLAY",
    `DESCRIPTION:Trial ending in 3 days: ${escapeIcs(trial.serviceName)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadCalendarEvent(trial: DetectedTrial): void {
  const ics = generateTrialCalendarEvent(trial);
  if (!ics) return;
  downloadBlob(
    ics,
    `trial-${trial.serviceName.toLowerCase().replace(/\s+/g, "-")}.ics`,
  );
}

export function downloadAllTrialEvents(trials: DetectedTrial[]): void {
  const active = trials.filter(
    (t) =>
      t.trialEndDate &&
      (t.trialStatus === "active" || t.trialStatus === "expiring-soon"),
  );
  if (active.length === 0) return;

  const events = active.map((trial) => {
    const endDate = new Date(trial.trialEndDate!);
    const uid = `trial-${trial.id}@leechdetector.com`;

    const postTrialInfo = trial.postTrialAmount
      ? `You will be charged ${trial.postTrialCurrency ?? "USD"} ${trial.postTrialAmount}/${trial.postTrialFrequency}.`
      : "You may be charged the subscription fee after the trial.";

    const cancelNote = trial.cancellationUrl
      ? `\\nCancel here: ${trial.cancellationUrl}`
      : "";

    const description = `Your free trial of ${trial.serviceName} ends today. ${postTrialInfo}${cancelNote}`;

    return [
      "BEGIN:VEVENT",
      `UID:${uid}`,
      `DTSTART;VALUE=DATE:${fmtDateVal(endDate)}`,
      `DTEND;VALUE=DATE:${fmtDateVal(nextDay(endDate))}`,
      `SUMMARY:⚠️ Trial Ending: ${escapeIcs(trial.serviceName)}`,
      `DESCRIPTION:${escapeIcs(description)}`,
      "STATUS:CONFIRMED",
      `URL:${escapeIcs(trial.cancellationUrl ?? "")}`,
      // VALARM: 3 days before
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcs(`Reminder: ${trial.serviceName} trial ending on ${trial.trialEndDate}`)}`,
      "TRIGGER:-P3D",
      "END:VALARM",
      // VALARM: 1 day before
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${escapeIcs(`Reminder: ${trial.serviceName} trial ending on ${trial.trialEndDate}`)}`,
      "TRIGGER:-P1D",
      "END:VALARM",
      "END:VEVENT",
    ].join("\r\n");
  });

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Leech Detector//Trial Alerts//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...events,
    "END:VCALENDAR",
  ].join("\r\n");

  downloadBlob(ics, "leech-detector-trial-alerts.ics");
}

function downloadBlob(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
