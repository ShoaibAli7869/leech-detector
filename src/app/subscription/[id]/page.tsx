import type { Metadata } from "next";
import SubscriptionHealthClient from "./SubscriptionHealthClient";

export const metadata: Metadata = {
  title: "Subscription — Leech Detector",
  description:
    "Private subscription health page. Not indexable by search engines.",
  robots: { index: false, follow: false },
};

export default function SubscriptionHealthPage() {
  return <SubscriptionHealthClient />;
}
