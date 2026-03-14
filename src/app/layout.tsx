import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Leech Detector — Find and Kill Forgotten Subscriptions",
  description:
    "Leech Detector scans your email to find every subscription you're paying for — active, forgotten, and about to charge. 100% local processing. Your data never leaves your browser.",
  keywords: [
    "subscription tracker",
    "cancel subscriptions",
    "forgotten subscriptions",
    "privacy",
    "email scanner",
  ],
  authors: [{ name: "Leech Detector" }],
  openGraph: {
    title: "Leech Detector — Find and Kill Forgotten Subscriptions",
    description:
      "Stop bleeding money on forgotten subscriptions. Privacy-first. Everything stays on your device.",
    type: "website",
  },
  icons: {
    icon: [
      {
        url: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🧛</text></svg>",
        type: "image/svg+xml",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} antialiased noise-overlay`}>
        {children}
      </body>
    </html>
  );
}
