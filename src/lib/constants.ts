export const APP_NAME = "Leech Detector";
export const APP_DESCRIPTION =
  "Find and kill forgotten subscriptions. Privacy-first. Everything stays on your device.";
export const APP_URL = "https://leechdetector.app";
export const GITHUB_URL = "https://github.com/leech-detector/leech-detector";
export const CONTACT_EMAIL = "hello@leechdetector.app";

export const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Privacy", href: "#privacy" },
] as const;

export const TRUST_BADGES = [
  { icon: "🔒", label: "100% Local Processing" },
  { icon: "🛡️", label: "No Data Leaves Your Device" },
  { icon: "📖", label: "Open Source" },
  { icon: "👁️", label: "Read-Only Access" },
] as const;

export const FEATURES = [
  {
    title: "Instant Inbox Scan",
    description:
      "Revoke tears through your inbox in seconds — surfacing every subscription receipt, renewal notice, and forgotten trial buried in your email.",
    tag: "DETECTION",
  },
  {
    title: "Real-Time Spending Breakdown",
    description:
      "See exactly how much leaves your account every month, quarter, and year. No guessing. No surprises. Just hard numbers that hit you in the face.",
    tag: "ANALYTICS",
  },
  {
    title: "Renewal Alerts Before They Strike",
    description:
      "Get warned before a subscription auto-renews and silently drains your bank. Revoke catches renewals 3–7 days early so you can kill them first.",
    tag: "ALERTS",
  },
  {
    title: "Wall of Shame",
    description:
      "Every dead subscription you kept paying for — exposed. See the total damage, ranked by how much money each one burned while you weren't looking.",
    tag: "INSIGHTS",
  },
] as const;

export const STEPS = [
  {
    number: "01",
    title: "Connect Your Inbox",
    description:
      "One-click Gmail connect. We request read-only access to scan receipts — nothing else. No passwords. No bank links. No BS.",
    tag: "CONNECT",
  },
  {
    number: "02",
    title: "We Expose Everything",
    description:
      "Revoke rips through your inbox locally — on your device — and surfaces every active, forgotten, and zombie subscription draining your wallet.",
    tag: "SCAN",
  },
  {
    number: "03",
    title: "Kill What's Bleeding You",
    description:
      "See the full damage. Get renewal warnings before they hit. Cancel directly or mark subscriptions for death. You're in control now.",
    tag: "REVOKE",
  },
] as const;

export const API_SCOPES = [
  {
    scope: "gmail.readonly",
    reason:
      "Read email metadata and body content to identify subscription-related emails (receipts, confirmations, renewal notices).",
  },
  {
    scope: "userinfo.email",
    reason:
      "Display your email address in the app so you know which account is connected.",
  },
  {
    scope: "userinfo.profile",
    reason: "Display your name in the dashboard for a personalized experience.",
  },
] as const;
