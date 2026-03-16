import type { Metadata } from "next";
import GuidesClientContent from "@/components/guides/GuidesClientContent";

export const metadata: Metadata = {
  title: "Cancellation Guides — Step-by-Step Instructions | Leech Detector",
  description:
    "Step-by-step cancellation guides for 30+ subscription services. Rated by difficulty. We expose every dark pattern they use to trap you.",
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
