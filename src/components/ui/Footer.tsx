import Link from "next/link";
import { Github, BookOpen, ShieldCheck, Ghost } from "lucide-react";
import { COPY } from "@/lib/copy";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border/50 bg-background/50 backdrop-blur-sm py-8">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          {/* Logo & Copyright */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-accent/10 text-accent">
              <Ghost className="h-4 w-4" />
            </div>
            <div className="flex flex-col text-sm">
              <span className="font-bold text-foreground leading-none">
                Leech Detector
              </span>
              <span className="text-muted-foreground text-xs mt-0.5">
                © {year} Open Source
              </span>
            </div>
          </div>

          {/* Tagline (Desktop) */}
          <div className="hidden md:block text-sm text-muted-foreground text-center max-w-sm px-4">
            {COPY.footer.tagline}
          </div>

          {/* Links */}
          <div className="flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link
              href="/privacy"
              className="flex items-center gap-2 hover:text-foreground transition-colors group"
            >
              <ShieldCheck className="h-4 w-4 opacity-70 group-hover:opacity-100 transition-opacity" />
              <span>Privacy</span>
            </Link>
            <Link
              href="/guides"
              className="flex items-center gap-2 hover:text-foreground transition-colors group"
            >
              <BookOpen className="h-4 w-4 opacity-70 group-hover:opacity-100 transition-opacity" />
              <span>Guides</span>
            </Link>
            <a
              href="https://github.com/leech-detector/leech-detector"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-foreground transition-colors group"
            >
              <Github className="h-4 w-4 opacity-70 group-hover:opacity-100 transition-opacity" />
              <span>GitHub</span>
            </a>
          </div>
        </div>

        {/* Tagline (Mobile) */}
        <div className="mt-6 md:hidden text-center text-xs text-muted-foreground px-4 opacity-80">
          {COPY.footer.tagline}
        </div>
      </div>
    </footer>
  );
}
