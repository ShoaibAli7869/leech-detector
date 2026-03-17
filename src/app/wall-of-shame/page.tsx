import type { Metadata } from "next";
import WallOfShameClient from "@/components/wall-of-shame/WallOfShameClient";

export const metadata: Metadata = {
  title:
    "Wall of Shame — Companies That Make It Hardest to Cancel | Leech Detector",
  description:
    "We ranked subscription services by how difficult they make it to cancel. See which companies use the most dark patterns to trap you.",
};

export default function WallOfShamePage() {
  return (
    <div className="min-h-screen pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-4xl sm:text-5xl font-black text-foreground mb-4">
            🏴 The Wall of Shame
          </h1>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-xl mx-auto">
            These companies make it{" "}
            <strong className="text-foreground">deliberately difficult</strong>{" "}
            to cancel. We rate every service on how many dark patterns they use
            to trap&nbsp;you.
          </p>
        </div>

        <WallOfShameClient />
      </div>
    </div>
  );
}
