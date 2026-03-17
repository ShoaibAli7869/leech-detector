"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  Menu,
  X,
  Ghost,
  ArrowRight,
  LayoutDashboard,
  Settings,
  BookOpen,
  ShieldAlert,
} from "lucide-react";

const NAV_LINKS = [
  { href: "/guides", label: "Guides", icon: BookOpen },
  { href: "/wall-of-shame", label: "Wall of Shame", icon: ShieldAlert },
];

const AUTH_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function NavHeader() {
  const pathname = usePathname();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Handle scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname?.startsWith(href + "/"));

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 border-b ${
        scrolled
          ? "bg-background/80 backdrop-blur-xl border-border shadow-sm"
          : "bg-background/0 border-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-foreground font-bold text-lg shrink-0 group"
          onClick={() => setMenuOpen(false)}
        >
          <div className="p-1.5 rounded-lg bg-accent/10 text-accent group-hover:bg-accent/20 transition-colors">
            <Ghost className="h-5 w-5" />
          </div>
          <span className="hidden sm:inline tracking-tight">
            Leech Detector
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-3 py-2 rounded-lg text-sm transition-all flex items-center gap-2 ${
                isActive(link.href)
                  ? "bg-accent/10 text-accent font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/5"
              }`}
            >
              <link.icon className="h-4 w-4 opacity-70" />
              {link.label}
            </Link>
          ))}

          {user &&
            AUTH_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-2 rounded-lg text-sm transition-all flex items-center gap-2 ${
                  isActive(link.href)
                    ? "bg-accent/10 text-accent font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/5"
                }`}
              >
                <link.icon className="h-4 w-4 opacity-70" />
                {link.label}
              </Link>
            ))}
        </div>

        {/* Desktop CTA & Profile */}
        <div className="hidden md:flex items-center gap-3">
          {!user && (
            <Link
              href="/dashboard"
              className="group inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-semibold shadow-md shadow-orange-500/20 hover:shadow-lg hover:shadow-orange-500/30 hover:brightness-110 transition-all"
            >
              Get Started
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
          {user && (
            <div className="flex items-center gap-3 pl-2 border-l border-border/50">
              <div className="flex flex-col items-end leading-none">
                <span className="text-xs font-medium text-foreground">
                  {user.name.split(" ")[0]}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  Free Plan
                </span>
              </div>
              <div className="relative h-9 w-9 rounded-full bg-gradient-to-br from-accent/20 to-orange-500/20 border border-accent/20 flex items-center justify-center text-sm font-bold text-accent shadow-sm overflow-hidden">
                {user.picture ? (
                  <Image
                    src={user.picture}
                    alt={user.name}
                    fill
                    className="object-cover"
                    sizes="36px"
                  />
                ) : (
                  user.name?.[0]?.toUpperCase() || "U"
                )}
              </div>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/5 transition-colors cursor-pointer"
          aria-label="Menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute right-0 top-0 h-full w-72 max-w-[85vw] bg-background border-l border-border shadow-2xl p-6 flex flex-col animate-in slide-in-from-right duration-300">
            <div className="flex items-center justify-between mb-8">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 text-foreground font-bold text-lg"
              >
                <div className="p-1.5 rounded-lg bg-accent/10 text-accent">
                  <Ghost className="h-5 w-5" />
                </div>
                <span>Leech Detector</span>
              </Link>
              <button
                onClick={() => setMenuOpen(false)}
                className="p-2 -mr-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/5 transition-colors"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="space-y-1 flex-1">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive("/") && pathname === "/"
                    ? "bg-accent/10 text-accent font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/5"
                }`}
              >
                <Ghost className="h-4 w-4" />
                Home
              </Link>

              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive(link.href)
                      ? "bg-accent/10 text-accent font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/5"
                  }`}
                >
                  <link.icon className="h-4 w-4" />
                  {link.label}
                </Link>
              ))}

              <div className="my-4 border-t border-border/50" />

              {user && (
                <>
                  <div className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Account
                  </div>
                  {AUTH_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                        isActive(link.href)
                          ? "bg-accent/10 text-accent font-medium"
                          : "text-muted-foreground hover:text-foreground hover:bg-accent/5"
                      }`}
                    >
                      <link.icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  ))}
                </>
              )}

              {!user && (
                <div className="pt-4">
                  <Link
                    href="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 text-white text-sm font-semibold shadow-lg shadow-orange-500/20 hover:brightness-110 transition-all active:scale-[0.98]"
                  >
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </nav>

            <div className="pt-6 border-t border-border text-xs text-muted-foreground text-center">
              <p>© {new Date().getFullYear()} Leech Detector</p>
              <p className="mt-1 opacity-60">Privacy First & Open Source</p>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
