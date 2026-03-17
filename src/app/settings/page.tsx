import type { Metadata } from "next";
import SettingsClient from "@/components/settings/SettingsClient";

export const metadata: Metadata = {
  title: "Settings — Leech Detector",
  description:
    "Manage local preferences for Leech Detector. Settings are stored in your browser; this page is private and not indexable.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SettingsPage() {
  return <SettingsClient />;
}
