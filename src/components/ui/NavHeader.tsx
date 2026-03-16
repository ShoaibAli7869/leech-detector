"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

const NAV_LINKS = [
  { href: "/guides", label: "Guides" },
  { href: "/wall-of-shame", label: "Wall of Shame" },
];

export default function NavHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-background/60 backdrop-blur-xl border-b border-border">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 text-foreground font-bold text-lg shrink-0">
          <span className="text-2xl">🧛</span>
          <span className="hidden sm:inline">Leech Detector</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(link => (
            <Link key={link.href} href={link.href}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                pathname === link.href || pathname?.startsWith(link.href + "/")
                  ? "bg-accent/10 text-accent font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}>
              {link.label}
            </Link>
          ))}
          {user && (
            <Link href="/dashboard"
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                pathname === "/dashboard"
                  ? "bg-accent/10 text-accent font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}>
              Dashboard
            </Link>
          )}
        </div>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          {!user && (
            <Link href="/dashboard"
              className="px-4 py-1.5 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-semibold hover:brightness-110 transition-all">
              Get Started
            </Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <button onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          aria-label="Menu">
          {menuOpen ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl">
          <div className="px-4 py-3 space-y-1">
            {NAV_LINKS.map(link => (
              <Link key={link.href} href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm ${
                  pathname === link.href
                    ? "bg-accent/10 text-accent font-medium"
                    : "text-muted-foreground"
                }`}>
                {link.label}
              </Link>
            ))}
            {user ? (
              <Link href="/dashboard" onClick={() => setMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm text-muted-foreground">
                Dashboard
              </Link>
            ) : (
              <Link href="/dashboard" onClick={() => setMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm text-accent font-medium">
                Get Started →
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
