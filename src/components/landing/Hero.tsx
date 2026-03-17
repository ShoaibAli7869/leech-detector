"use client";

import {
  useEffect,
  useRef,
  useState,
  memo,
  type ReactNode,
  type RefObject,
} from "react";
import {
  ArrowRight,
  ArrowDown,
  Zap,
  Lock,
  ShieldCheck,
  EyeOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

/* ================================================================
   IMAGE OPTIONS — swap HERO_IMAGE to try different looks
   ================================================================

   // Dark blockchain / data visualization
   "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=960&q=80"

   // Analytics dashboard — thematic
   "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=960&q=80"

   // Abstract dark 3D shapes
   "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=960&q=80"

   // Dark abstract metallic spheres
   "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?auto=format&fit=crop&w=960&q=80"

   // Futuristic dark workspace
   "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=960&q=80"

   ================================================================ */

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=960&q=80";

const BLUR_PLACEHOLDER =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iOTYwIiBoZWlnaHQ9IjcyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMTExMTE1Ii8+PC9zdmc+";

const TARGET_AMOUNT = 2249.16;

const STATS = [
  { value: "50K+", label: "Subs Killed" },
  { value: "$2.8M", label: "Money Saved" },
  { value: "12K+", label: "Active Users" },
  { value: "100%", label: "Private & Local" },
] as const;

const TRUST = [
  { label: "100% Private", icon: Lock },
  { label: "Local Only", icon: ShieldCheck },
  { label: "Zero Tracking", icon: EyeOff },
] as const;

/* ================================================================
   HOOKS
   ================================================================ */

function useCountUp(target: number, duration = 2400): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    let step = 0;

    const id = setInterval(() => {
      step += 1;
      current = Math.min(current + increment + Math.random() * 8, target);
      setValue(current);

      if (step >= steps) {
        setValue(target);
        clearInterval(id);
      }
    }, duration / steps);

    return () => clearInterval(id);
  }, [target, duration]);

  return value;
}

function useInView(threshold = 0.1): [RefObject<HTMLElement | null>, boolean] {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible];
}

/* ================================================================
   HELPERS
   ================================================================ */

const formatMoney = (n: number): string =>
  n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

/* ================================================================
   FADE WRAPPER — staggered reveal on scroll
   ================================================================ */

interface FadeProps {
  children: ReactNode;
  show: boolean;
  delay?: number;
  className?: string;
}

const Fade = memo<FadeProps>(
  ({ children, show, delay = 0, className = "" }) => (
    <div
      className={`
        transition-all duration-700 ease-out will-change-[transform,opacity]
        ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}
        ${className}
      `}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  ),
);
Fade.displayName = "Fade";

/* ================================================================
   HERO
   ================================================================ */

export default function Hero() {
  const amount = useCountUp(TARGET_AMOUNT);
  const [sectionRef, isVisible] = useInView(0.08);

  return (
    <section
      ref={sectionRef as RefObject<HTMLElement>}
      id="hero"
      aria-label="Hero section"
      className="
        relative min-h-screen flex flex-col items-center justify-center
        bg-[#08080C] px-3 sm:px-5 lg:px-10 py-6 sm:py-8 lg:py-14
      "
    >
      {/* ── PAGE BACKGROUND — dot grid ── */}
      <div
        className="absolute inset-0 opacity-[0.012] pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* ── PAGE BACKGROUND — ambient top glow ── */}
      <div
        className="
          absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/3
          w-[800px] h-[500px] rounded-full pointer-events-none
          bg-[#DC2626]/[0.025] blur-[150px]
        "
        aria-hidden="true"
      />

      {/* ══════════════════════════════════════════════════════
          HERO CARD
          ══════════════════════════════════════════════════════ */}
      <div
        className="
          group relative w-full max-w-[1380px]
          bg-[#111115] rounded-[16px] sm:rounded-[20px] lg:rounded-[24px]
          border border-white/[0.04] hover:border-white/[0.07]
          overflow-hidden transition-colors duration-500
        "
      >
        {/* Card top highlight — simulates light from above */}
        <div
          className="
            absolute top-0 inset-x-0 h-px
            bg-gradient-to-r from-transparent via-white/[0.06] to-transparent
          "
          aria-hidden="true"
        />

        {/* Card outer glow — visible on hover */}
        <div
          className="
            absolute -inset-1 rounded-[28px] -z-10 pointer-events-none
            blur-[100px] opacity-0 group-hover:opacity-20
            bg-gradient-to-br from-[#DC2626]/15 via-transparent to-[#EA580C]/10
            transition-opacity duration-700
          "
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr]">
          {/* ──────────────────────────────────────────────
              LEFT COLUMN — Content
              ────────────────────────────────────────────── */}
          <div
            className="
              flex flex-col justify-center relative z-10
              px-5 py-8
              sm:px-10 sm:py-12
              lg:pl-14 lg:pr-6 lg:py-16
              xl:pl-16 xl:py-20
            "
          >
            {/* ── Announcement Pill ── */}
            <Fade show={isVisible} delay={0} className="mb-7 sm:mb-9">
              <div
                className="
                  inline-flex items-center rounded-full
                  bg-[#19191F] border border-white/[0.05]
                  p-[3px] sm:p-1 w-fit
                "
              >
                <span
                  className="
                    px-3 sm:px-4 py-1 sm:py-1.5
                    text-[10px] sm:text-[11px]
                    font-semibold text-[#71717A]
                    tracking-[0.04em] whitespace-nowrap
                  "
                >
                  💀 1,000+ subscriptions killed today
                </span>
                <span
                  className="
                    inline-flex items-center gap-1
                    bg-[#DC2626] text-white
                    text-[10px] sm:text-[11px] font-bold
                    px-3 sm:px-4 py-1 sm:py-1.5 rounded-full
                    uppercase tracking-[0.06em] whitespace-nowrap
                    cursor-pointer select-none
                    hover:bg-[#EF4444] transition-all duration-150
                    hover:shadow-[0_0_20px_rgba(220,38,38,0.4)]
                  "
                >
                  Join now
                  <ArrowRight
                    className="h-2.5 w-2.5 sm:h-3 sm:w-3"
                    strokeWidth={2.5}
                  />
                </span>
              </div>
            </Fade>

            {/* ── Money Counter ── */}
            <Fade show={isVisible} delay={100} className="mb-5 sm:mb-6">
              <p
                className="
                  text-[10px] sm:text-[11px] font-semibold text-[#52525B]
                  uppercase tracking-[0.06em] mb-2
                "
              >
                Average annual loss on forgotten subs
              </p>
              <div className="relative inline-block">
                <span
                  className="
                    font-mono text-[38px] sm:text-[52px] md:text-[62px] lg:text-[68px]
                    font-bold tracking-tight leading-none select-none
                    bg-clip-text text-transparent
                    bg-gradient-to-r from-[#DC2626] via-[#E04040] to-[#EA580C]
                  "
                >
                  ${formatMoney(amount)}
                </span>
                {/* Number glow */}
                <div
                  className="
                    absolute inset-0 -z-10
                    blur-[50px] opacity-[0.12]
                    bg-gradient-to-r from-[#DC2626] to-[#EA580C]
                    rounded-full scale-[1.3]
                  "
                  aria-hidden="true"
                />
              </div>
            </Fade>

            {/* ── Headline ── */}
            <Fade show={isVisible} delay={200} className="mb-5">
              <h1
                className="
                  text-[24px] sm:text-[36px] md:text-[46px] lg:text-[54px] xl:text-[60px]
                  font-[800] leading-[1.02] tracking-[-0.03em] text-[#FAFAFA]
                "
              >
                Kill Your
                <br className="hidden sm:block" />{" "}
                <span
                  className="
                    bg-clip-text text-transparent
                    bg-gradient-to-r from-[#DC2626] to-[#EA580C]
                  "
                >
                  Forgotten
                </span>{" "}
                Subscriptions
              </h1>
            </Fade>

            {/* ── Body ── */}
            <Fade show={isVisible} delay={300} className="mb-8 sm:mb-9">
              <p
                className="
                  text-[13px] sm:text-[15px] text-[#A1A1AA]
                  leading-[1.7] max-w-[440px]
                "
              >
                Revoke scans your inbox to uncover every subscription draining
                your wallet — active, forgotten, or silently renewing.{" "}
                <span className="text-[#FAFAFA] font-medium">
                  100% local. Nothing leaves your browser.&nbsp;⚡
                </span>
              </p>
            </Fade>

            {/* ── CTA Buttons ── */}
            <Fade show={isVisible} delay={380} className="mb-7 sm:mb-9">
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  className="
                    w-full sm:w-auto
                    bg-[#DC2626] hover:bg-[#EF4444] text-white
                    px-5 sm:px-7 h-11 sm:h-12 rounded-[6px]
                    font-bold uppercase tracking-[0.06em]
                    text-[11px] sm:text-[12px]
                    transition-all duration-150
                    hover:shadow-[0_0_30px_rgba(220,38,38,0.35)]
                    active:scale-[0.97]
                  "
                >
                  <Zap
                    className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-2"
                    strokeWidth={2.5}
                  />
                  Scan Subscriptions
                  <ArrowRight
                    className="h-3.5 w-3.5 sm:h-4 sm:w-4 ml-2"
                    strokeWidth={2.5}
                  />
                </Button>

                <Button
                  variant="outline"
                  size="lg"
                  className="
                    w-full sm:w-auto
                    bg-[#19191F] hover:bg-[#222228] text-[#D4D4D8]
                    border-[#2A2A32] hover:border-[#3F3F46]
                    px-5 sm:px-7 h-11 sm:h-12 rounded-[6px]
                    font-semibold text-[11px] sm:text-[12px]
                    transition-all duration-150
                  "
                >
                  How It Works
                </Button>
              </div>
            </Fade>

            {/* ── Trust Badges ── */}
            <Fade show={isVisible} delay={440} className="mb-8 sm:mb-10">
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {TRUST.map(({ label, icon: Icon }) => (
                  <Badge
                    key={label}
                    variant="outline"
                    className="
                      flex items-center gap-1.5
                      px-2 sm:px-2.5 py-0.5 sm:py-1
                      bg-transparent border-[#222228]
                      text-[#71717A] text-[9px] sm:text-[10px]
                      font-semibold uppercase tracking-[0.05em]
                      rounded-[4px]
                      hover:border-[#3F3F46] hover:text-[#A1A1AA]
                      transition-colors duration-200
                    "
                  >
                    <Icon
                      className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-[#DC2626]"
                      strokeWidth={2.5}
                    />
                    {label}
                  </Badge>
                ))}
              </div>
            </Fade>

            {/* ── Stats Row ── */}
            <Fade show={isVisible} delay={520}>
              <div
                className="
                  grid grid-cols-2 sm:grid-cols-4
                  gap-x-4 sm:gap-x-6 gap-y-4
                  border-t border-white/[0.04] pt-6 sm:pt-7
                "
              >
                {STATS.map(({ value, label }) => (
                  <div key={label}>
                    <span
                      className="
                        font-mono text-[18px] sm:text-[22px] lg:text-[24px]
                        font-bold text-[#FAFAFA]
                        tracking-tight leading-none block
                      "
                    >
                      {value}
                    </span>
                    <span
                      className="
                        text-[9px] sm:text-[10px] font-semibold text-[#52525B]
                        mt-1.5 uppercase tracking-[0.06em] block
                      "
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </Fade>
          </div>

          {/* ──────────────────────────────────────────────
              RIGHT COLUMN — Image
              ────────────────────────────────────────────── */}
          <div
            className="relative hidden lg:block min-h-[600px] xl:min-h-[680px]"
            aria-hidden="true"
          >
            {/* Lazy image with blur placeholder */}
            <Image
              src={HERO_IMAGE}
              alt=""
              fill
              loading="lazy"
              placeholder="blur"
              blurDataURL={BLUR_PLACEHOLDER}
              className="object-cover object-center"
              sizes="(max-width: 1023px) 0px, 45vw"
            />

            {/* Left fade — blends into card bg */}
            <div
              className="
                absolute inset-0
                bg-gradient-to-r from-[#111115] via-[#111115]/70 to-transparent
              "
            />

            {/* Bottom fade */}
            <div
              className="
                absolute inset-0
                bg-gradient-to-t from-[#111115]/80 via-transparent to-[#111115]/20
              "
            />

            {/* Red ambient glow */}
            <div
              className="
                absolute bottom-20 right-20
                w-52 h-52 rounded-full pointer-events-none
                bg-[#DC2626]/[0.06] blur-[80px]
              "
            />

            {/* Subtle vignette overlay */}
            <div
              className="
                absolute inset-0
                bg-radial-[at_70%_50%] from-transparent via-transparent to-[#111115]/40
              "
            />
          </div>

          {/* ── MOBILE IMAGE — shown on md, hidden on sm and lg+ ── */}
          <div
            className="relative block lg:hidden h-[200px] sm:h-[280px]"
            aria-hidden="true"
          >
            <Image
              src={HERO_IMAGE}
              alt=""
              fill
              loading="lazy"
              placeholder="blur"
              blurDataURL={BLUR_PLACEHOLDER}
              className="object-cover object-center"
              sizes="(max-width: 1023px) 100vw, 0px"
            />

            {/* Top fade into content */}
            <div
              className="
                absolute inset-0
                bg-gradient-to-b from-[#111115] via-transparent to-[#111115]/90
              "
            />

            {/* Red glow */}
            <div
              className="
                absolute bottom-4 right-8
                w-32 h-32 rounded-full pointer-events-none
                bg-[#DC2626]/[0.07] blur-[60px]
              "
            />
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          SCROLL INDICATOR
          ══════════════════════════════════════════════════════ */}
      <div
        className="
          mt-6 sm:mt-8 lg:mt-10
          flex flex-col items-center gap-1
          text-[#3F3F46] animate-bounce
        "
      >
        <span
          className="
            text-[9px] sm:text-[10px] tracking-[0.12em]
            uppercase font-semibold
          "
        >
          Scroll
        </span>
        <ArrowDown className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.5} />
      </div>
    </section>
  );
}
