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
    icon: "🔍",
    title: "Find Every Subscription",
    description:
      "Scans your email receipts to detect all active subscriptions, even ones you forgot about. Shows total monthly and yearly cost.",
  },
  {
    icon: "⚡",
    title: "Cancel in Seconds",
    description:
      "One-click cancellation links and step-by-step guides for every service. We rate how hard each company makes it to leave.",
  },
  {
    icon: "⏰",
    title: "Trial Expiry Alerts",
    description:
      "Get notified before free trials convert to paid. Never get surprise-charged again.",
  },
  {
    icon: "🚩",
    title: "Dark Pattern Exposure",
    description:
      "We flag price creep, zombie subscriptions, and shady cancellation tactics. See which companies are trying to trap you.",
  },
] as const;

export const STEPS = [
  {
    number: "01",
    title: "Connect Your Gmail",
    description:
      "Secure OAuth connection. We only request read-only access. We literally cannot modify or delete your emails.",
  },
  {
    number: "02",
    title: "We Scan Locally",
    description:
      "Our code runs in your browser. Your emails are processed on your device. Nothing is sent to our servers. Ever.",
  },
  {
    number: "03",
    title: "See Your Subscription Map",
    description:
      "Get a complete picture of what you're paying for, what you've forgotten, and what's about to charge you.",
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
    reason:
      "Display your name in the dashboard for a personalized experience.",
  },
] as const;
