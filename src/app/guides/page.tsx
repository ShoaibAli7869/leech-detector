import type { Metadata } from "next";
import GuidesClientContent from "@/components/guides/GuidesClientContent";

export const metadata: Metadata = {
  title: "Cancellation Guides — Step-by-Step Instructions | Leech Detector",
  description:
    "Step-by-step cancellation guides for 30+ subscription services. Rated by difficulty and focused on practical cancellation steps — we expose the dark patterns so you can act.",
  keywords: [
    "cancellation guides",
    "cancel subscriptions",
    "subscription guide",
    "how to cancel",
    "dark patterns",
    "subscription help",
  ],
  openGraph: {
    title: "Cancellation Guides — Step-by-Step Instructions | Leech Detector",
    description:
      "Practical, up-to-date cancellation guides for popular subscription services. Learn how to cancel and avoid dark patterns.",
    url: "https://leechdetector.com/guides",
    siteName: "Leech Detector",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cancellation Guides — Leech Detector",
    description:
      "Practical cancellation guides and dark-pattern exposes for subscription services.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function GuidesPage() {
  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-3">
            📖 Cancellation Guides
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Step-by-step instructions to cancel any subscription.
            <br className="hidden sm:block" />
            Rated by difficulty. Dark patterns exposed.
          </p>
        </div>

        <GuidesClientContent />
      </div>
    </div>
  );
}
