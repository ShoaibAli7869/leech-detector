import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ShieldCheck,
  Laptop,
  Cloud,
  Database,
  Server,
  Ban,
  Lock,
  EyeOff,
  Trash2,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy — How Leech Detector Protects Your Data",
  description:
    "Your email data never touches our servers. Learn exactly how Leech Detector keeps your data private.",
  openGraph: {
    title: "Privacy — How Leech Detector Protects Your Data",
    description:
      "Your email data never touches our servers. Learn exactly how Leech Detector keeps your data private.",
    url: "https://leechdetector.com/privacy",
    siteName: "Leech Detector",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy — How Leech Detector Protects Your Data",
    description:
      "Your email data never touches our servers. Learn exactly how Leech Detector keeps your data private.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-8">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            aria-label="Back to Home"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            Back to Home
          </Link>
        </div>

        <article className="prose prose-slate dark:prose-invert sm:prose-lg max-w-none">
          <div className="flex items-center gap-3 mb-6 not-prose">
            <div className="p-3 rounded-2xl bg-green-500/10 text-green-600 dark:text-green-400">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground m-0">
              How Your Data Is Protected
            </h1>
          </div>

          <p className="lead text-xl text-muted-foreground">
            We built Leech Detector with a simple promise:{" "}
            <strong className="text-foreground">
              Your data is yours, not ours.
            </strong>
          </p>

          <h2>The Short Version</h2>
          <ul className="list-none pl-0 space-y-4">
            <li className="flex gap-3">
              <Lock className="h-6 w-6 shrink-0 text-green-500 mt-1" />
              <span>
                Your emails and subscription data <strong>never</strong> leave
                your browser. We don&apos;t store or access anything on our
                servers.
              </span>
            </li>
            <li className="flex gap-3">
              <EyeOff className="h-6 w-6 shrink-0 text-blue-500 mt-1" />
              <span>
                We only read your Gmail for billing-related emails. We cannot
                send emails, delete them, or change your settings.
              </span>
            </li>
            <li className="flex gap-3">
              <Laptop className="h-6 w-6 shrink-0 text-purple-500 mt-1" />
              <span>
                All processing happens locally on your device—just like a
                calculator app running on your phone.
              </span>
            </li>
            <li className="flex gap-3">
              <Trash2 className="h-6 w-6 shrink-0 text-red-500 mt-1" />
              <span>
                You can delete everything instantly. Our code is open-source so
                you can verify exactly what it does.
              </span>
            </li>
          </ul>

          <h2>How Data Flows</h2>
          <p>
            When you click &quot;Connect Gmail,&quot; your browser opens a
            secure window to Google, where you approve read-only access to your
            inbox. During a scan, the app searches your emails right in your
            browser, pulling only the data it needs from Google&apos;s servers.
            Think of it like downloading a webpage—it runs on your computer, not
            ours.
          </p>

          <div className="my-10 not-prose">
            <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-8 text-center">
                Data Architecture
              </h3>

              <div className="flex flex-col items-center gap-8">
                {/* Top Row: Browser <-> Google */}
                <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-12 w-full justify-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="h-16 w-16 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
                      <Laptop className="h-8 w-8" />
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-foreground">
                        Your Browser
                      </div>
                      <div className="text-xs text-muted-foreground">
                        App runs here
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-1 text-muted-foreground/50">
                    <div className="flex gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                      <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse delay-75" />
                      <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse delay-150" />
                    </div>
                    <div className="text-[10px] uppercase font-bold tracking-widest">
                      Secure API
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-3">
                    <div className="h-16 w-16 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-600 dark:text-red-400">
                      <Cloud className="h-8 w-8" />
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-foreground">
                        Google Gmail
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Data source
                      </div>
                    </div>
                  </div>
                </div>

                {/* Arrow Down */}
                <div className="text-muted-foreground/30">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 5v14" />
                    <path d="m19 12-7 7-7-7" />
                  </svg>
                </div>

                {/* Middle: Local Storage */}
                <div className="flex flex-col items-center gap-3 p-4 rounded-xl bg-accent/5 border border-accent/20 w-full max-w-xs">
                  <div className="h-12 w-12 rounded-xl bg-accent/10 flex items-center justify-center text-accent">
                    <Database className="h-6 w-6" />
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-foreground">
                      IndexedDB (Local Storage)
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Where your receipts live
                    </div>
                  </div>
                </div>

                {/* Bottom: Our Servers (Blocked) */}
                <div className="relative mt-4 w-full max-w-xs opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <div className="bg-background rounded-full p-1">
                      <Ban className="h-12 w-12 text-red-500" />
                    </div>
                  </div>
                  <div className="flex flex-col items-center gap-3 p-4 rounded-xl border border-dashed border-border w-full">
                    <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
                      <Server className="h-6 w-6" />
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-muted-foreground">
                        Our Servers
                      </div>
                      <div className="text-xs text-muted-foreground/70">
                        No access. No storage.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <h2>What We Access</h2>
          <p>
            We ask Google for <strong>read-only permission</strong> to your
            Gmail. This token allows us to look at your emails but never send,
            delete, or modify them.
          </p>
          <p>
            The scanner filters strictly for emails related to billing,
            receipts, and subscriptions—like &quot;invoice,&quot; &quot;payment
            confirmation,&quot; or &quot;trial ending.&quot; It ignores
            everything else. We don&apos;t see your personal conversations,
            photos, or attachments.
          </p>

          <h2>Where Your Data Lives</h2>
          <p>
            All extracted subscription details are stored in{" "}
            <strong>IndexedDB</strong>, a database built into your browser. Your
            Gmail access token is kept in <strong>SessionStorage</strong>, which
            is wiped automatically when you close the tab.
          </p>
          <p>
            Because we don&apos;t have a backend database for user data, your
            information physically resides on your device.
          </p>

          <h2>How to Verify Our Claims</h2>
          <p>
            Don&apos;t just take our word for it. Open your browser&apos;s
            DevTools (right-click and select &quot;Inspect&quot;), go to the{" "}
            <strong>Network</strong> tab, and run a scan. You will see requests
            going to <code>googleapis.com</code>, but <strong>never</strong> to
            our own domain for data collection.
          </p>
          <p>
            Our entire codebase is also open-source on GitHub. You (or a
            technical friend) can review every line of code to confirm there are
            no hidden data leaks.
          </p>

          <h2>How to Delete Your Data</h2>
          <p>
            Click &quot;Clear All Local Data&quot; in the Settings page to wipe
            IndexedDB and LocalStorage instantly. To revoke our access entirely,
            visit{" "}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Account Permissions
            </a>{" "}
            and remove Leech Detector.
          </p>

          <h2>Contact & Reporting</h2>
          <p>
            For privacy questions, email us at{" "}
            <a
              href="mailto:privacy@leechdetector.com"
              className="text-accent no-underline hover:underline"
            >
              privacy@leechdetector.com
            </a>
            . If you spot a security vulnerability, please report it on our{" "}
            <a
              href="https://github.com/leech-detector/leech-detector"
              target="_blank"
              rel="noreferrer"
              className="text-accent no-underline hover:underline"
            >
              GitHub repository
            </a>
            .
          </p>
        </article>
      </main>
    </div>
  );
}
