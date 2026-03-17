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
  Mail,
  ShieldCheck,
  Skull,
  Zap,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { STEPS } from "@/lib/constants";

/* ================================================================
   ICON MAP
   ================================================================ */

const STEP_ICONS: LucideIcon[] = [Mail, ShieldCheck, Skull];

/* ================================================================
   HOOKS
   ================================================================ */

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
   FADE WRAPPER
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
        ${show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}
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
   STEP CARD
   ================================================================ */

interface StepCardProps {
  number: string;
  title: string;
  description: string;
  tag: string;
  icon: LucideIcon;
  index: number;
  show: boolean;
  isLast: boolean;
}

const StepCard = memo<StepCardProps>(
  ({ number, title, description, tag, icon: Icon, index, show, isLast }) => (
    <Fade show={show} delay={index * 120 + 200}>
      <div className="relative h-full flex flex-col">
        {/* ── Connector line (desktop only) ── */}
        {!isLast && (
          <div
            className="
              hidden lg:block
              absolute top-[54px] left-[calc(50%+36px)] right-[-50%]
              z-0 pointer-events-none
            "
            aria-hidden="true"
          >
            {/* Dashed line */}
            <div
              className="
                h-px w-full
                border-t border-dashed border-white/[0.06]
              "
            />
            {/* Animated glow dot traveling on line */}
            <div
              className="
                absolute top-1/2 -translate-y-1/2 left-0
                w-2 h-2 rounded-full
                bg-[#DC2626]/40 blur-[3px]
                animate-pulse
              "
            />
          </div>
        )}

        {/* ── Card ── */}
        <div
          className="
            group relative z-10 h-full
            bg-[#111115] rounded-[16px] sm:rounded-[20px]
            border border-white/[0.04] hover:border-white/[0.08]
            p-5 sm:p-7 lg:p-8
            transition-all duration-500
            hover:shadow-[0_0_40px_rgba(220,38,38,0.06)]
            flex flex-col items-center text-center
          "
        >
          {/* Card top highlight */}
          <div
            className="
              absolute top-0 inset-x-4 h-px
              bg-gradient-to-r from-transparent via-white/[0.05] to-transparent
            "
            aria-hidden="true"
          />

          {/* Hover glow */}
          <div
            className="
              absolute -inset-px rounded-[20px] -z-10 pointer-events-none
              opacity-0 group-hover:opacity-100
              bg-gradient-to-br from-[#DC2626]/[0.04] via-transparent to-[#EA580C]/[0.03]
              blur-xl transition-opacity duration-700
            "
            aria-hidden="true"
          />

          {/* Step number + Icon row */}
          <div className="relative mb-6 sm:mb-7">
            {/* Icon box */}
            <div
              className="
                relative
                w-16 h-16 sm:w-[72px] sm:h-[72px]
                rounded-[14px] sm:rounded-[16px]
                bg-[#19191F] border border-white/[0.04]
                flex items-center justify-center
                group-hover:bg-[#DC2626]/[0.08]
                group-hover:border-[#DC2626]/[0.15]
                group-hover:shadow-[0_0_24px_rgba(220,38,38,0.12)]
                transition-all duration-300
              "
            >
              <Icon
                className="
                  h-6 w-6 sm:h-7 sm:w-7
                  text-[#52525B]
                  group-hover:text-[#DC2626]
                  transition-colors duration-300
                "
                strokeWidth={2.5}
              />
            </div>

            {/* Number badge — positioned top-right of icon box */}
            <div
              className="
                absolute -top-2.5 -right-2.5
                w-7 h-7 sm:w-8 sm:h-8
                rounded-full
                bg-[#DC2626] border-[3px] border-[#111115]
                flex items-center justify-center
                shadow-[0_0_12px_rgba(220,38,38,0.3)]
              "
            >
              <span
                className="
                  font-mono text-[10px] sm:text-[11px]
                  font-bold text-white leading-none
                "
              >
                {number}
              </span>
            </div>
          </div>

          {/* Tag */}
          <Badge
            variant="outline"
            className="
              mb-4 sm:mb-5
              bg-[#DC2626]/[0.06] border-[#DC2626]/[0.12]
              text-[#DC2626] rounded-[4px]
              px-2 sm:px-2.5 py-0.5
              text-[9px] sm:text-[10px] font-bold
              uppercase tracking-[0.08em]
            "
          >
            {tag}
          </Badge>

          {/* Title */}
          <h3
            className="
              text-[17px] sm:text-[19px] lg:text-[21px]
              font-[700] tracking-[-0.01em]
              text-[#FAFAFA] mb-3 sm:mb-3.5
              group-hover:text-white
              transition-colors duration-300
            "
          >
            {title}
          </h3>

          {/* Description */}
          <p
            className="
              text-[12px] sm:text-[13px] lg:text-[14px]
              text-[#71717A] leading-[1.7]
              group-hover:text-[#A1A1AA]
              transition-colors duration-300
              max-w-[320px]
            "
          >
            {description}
          </p>
        </div>
      </div>
    </Fade>
  ),
);
StepCard.displayName = "StepCard";

/* ================================================================
   HOW IT WORKS SECTION
   ================================================================ */

export default function HowItWorks() {
  const [sectionRef, isVisible] = useInView(0.08);

  return (
    <section
      ref={sectionRef as RefObject<HTMLElement>}
      id="how-it-works"
      aria-label="How it works"
      className="
        relative
        bg-[#08080C]
        px-3 sm:px-5 lg:px-10
        py-16 sm:py-24 lg:py-32
        overflow-hidden
      "
    >
      {/* ── Background — dot grid ── */}
      <div
        className="absolute inset-0 opacity-[0.012] pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* ── Background — ambient glow ── */}
      <div
        className="
          absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
          w-[600px] h-[400px] rounded-full pointer-events-none
          bg-[#DC2626]/[0.015] blur-[160px]
        "
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1380px] mx-auto">
        {/* ══════════════════════════════════════════════
            SECTION HEADER
            ══════════════════════════════════════════════ */}
        <div className="text-center mb-12 sm:mb-16 lg:mb-20">
          {/* Section tag */}
          <Fade show={isVisible} delay={0}>
            <Badge
              variant="outline"
              className="
                mx-auto mb-5 sm:mb-6
                bg-[#DC2626]/[0.06] border-[#DC2626]/[0.12]
                text-[#DC2626] rounded-[4px]
                px-3 py-1
                text-[10px] sm:text-[11px] font-bold
                uppercase tracking-[0.08em]
                inline-flex
              "
            >
              <Zap className="h-3 w-3 mr-1.5" strokeWidth={2.5} />
              How It Works
            </Badge>
          </Fade>

          {/* Heading */}
          <Fade show={isVisible} delay={80}>
            <h2
              className="
                text-[24px] sm:text-[32px] md:text-[40px] lg:text-[48px]
                font-[800] leading-[1.05] tracking-[-0.03em]
                text-[#FAFAFA] mb-4 sm:mb-5
              "
            >
              Three Steps to{" "}
              <span
                className="
                  bg-clip-text text-transparent
                  bg-gradient-to-r from-[#DC2626] to-[#EA580C]
                "
              >
                Kill the Bleed
              </span>
            </h2>
          </Fade>

          {/* Subheading */}
          <Fade show={isVisible} delay={140}>
            <p
              className="
                text-[13px] sm:text-[15px] lg:text-[16px]
                text-[#71717A] leading-[1.7]
                max-w-lg mx-auto
              "
            >
              No sign-up forms. No bank connections. No data harvesting.
              <br className="hidden sm:block" />
              Just connect, scan, and revoke.
            </p>
          </Fade>
        </div>

        {/* ══════════════════════════════════════════════
            OUTER CARD (wraps all 3 steps)
            ══════════════════════════════════════════════ */}
        <Fade show={isVisible} delay={200}>
          <div
            className="
              relative
              bg-[#0C0C10] rounded-[18px] sm:rounded-[22px] lg:rounded-[24px]
              border border-white/[0.03]
              p-3 sm:p-5 lg:p-6
            "
          >
            {/* Outer card top highlight */}
            <div
              className="
                absolute top-0 inset-x-8 h-px
                bg-gradient-to-r from-transparent via-white/[0.04] to-transparent
              "
              aria-hidden="true"
            />

            {/* ── Step cards grid ── */}
            <div
              className="
                grid grid-cols-1 md:grid-cols-3
                gap-3 sm:gap-4 lg:gap-5
              "
            >
              {STEPS.map((step, index) => (
                <StepCard
                  key={step.number}
                  number={step.number}
                  title={step.title}
                  description={step.description}
                  tag={step.tag}
                  icon={STEP_ICONS[index % STEP_ICONS.length]}
                  index={index}
                  show={isVisible}
                  isLast={index === STEPS.length - 1}
                />
              ))}
            </div>
          </div>
        </Fade>

        {/* ══════════════════════════════════════════════
            BOTTOM CTA STRIP
            ══════════════════════════════════════════════ */}
        <Fade show={isVisible} delay={650}>
          <div
            className="
              mt-5 sm:mt-6
              relative overflow-hidden
              bg-[#111115] rounded-[16px] sm:rounded-[20px]
              border border-white/[0.04]
              px-5 py-5
              sm:px-8 sm:py-6
              lg:px-12 lg:py-7
              flex flex-col sm:flex-row items-center
              justify-between gap-4 sm:gap-6
            "
          >
            {/* Strip top highlight */}
            <div
              className="
                absolute top-0 inset-x-6 h-px
                bg-gradient-to-r from-transparent via-white/[0.05] to-transparent
              "
              aria-hidden="true"
            />

            {/* Ambient glow */}
            <div
              className="
                absolute -bottom-16 -left-16
                w-48 h-48 rounded-full pointer-events-none
                bg-[#DC2626]/[0.04] blur-[70px]
              "
              aria-hidden="true"
            />

            {/* Left — info */}
            <div className="text-center sm:text-left relative z-10">
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-1.5">
                <div
                  className="
                    w-2 h-2 rounded-full bg-[#22C55E]
                    shadow-[0_0_8px_rgba(34,197,94,0.5)]
                    animate-pulse
                  "
                />
                <span
                  className="
                    text-[10px] sm:text-[11px] font-bold
                    text-[#22C55E] uppercase tracking-[0.06em]
                  "
                >
                  Takes 30 seconds
                </span>
              </div>
              <h3
                className="
                  text-[15px] sm:text-[18px] lg:text-[20px]
                  font-[700] tracking-[-0.01em]
                  text-[#FAFAFA]
                "
              >
                No signup. No credit card. No data leaves your device.
              </h3>
            </div>

            {/* Right — CTA button */}
            <button
              className="
                relative z-10
                w-full sm:w-auto
                bg-[#DC2626] hover:bg-[#EF4444] text-white
                px-6 sm:px-8 py-2.5 sm:py-3 rounded-[6px]
                font-bold uppercase tracking-[0.06em]
                text-[11px] sm:text-[12px]
                transition-all duration-150
                hover:shadow-[0_0_30px_rgba(220,38,38,0.35)]
                active:scale-[0.97]
                flex items-center justify-center gap-2
                whitespace-nowrap shrink-0
              "
            >
              <Zap className="h-3.5 w-3.5" strokeWidth={2.5} />
              Start Scanning
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
          </div>
        </Fade>
      </div>
    </section>
  );
}
