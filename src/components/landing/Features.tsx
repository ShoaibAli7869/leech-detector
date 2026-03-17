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
  Search,
  Zap,
  Timer,
  Skull,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FEATURES } from "@/lib/constants";

/* ================================================================
   ICON MAP
   ================================================================ */

const ICON_MAP: LucideIcon[] = [Search, Zap, Timer, Skull];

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
   FEATURE CARD
   ================================================================ */

interface FeatureCardProps {
  title: string;
  description: string;
  tag: string;
  icon: LucideIcon;
  index: number;
  show: boolean;
}

const FeatureCard = memo<FeatureCardProps>(
  ({ title, description, tag, icon: Icon, index, show }) => (
    <Fade show={show} delay={index * 100 + 200}>
      <div
        className="
          group relative h-full
          bg-[#111115] rounded-[16px] sm:rounded-[20px]
          border border-white/[0.04] hover:border-white/[0.08]
          p-5 sm:p-7 lg:p-8
          transition-all duration-500
          hover:shadow-[0_0_40px_rgba(220,38,38,0.06)]
        "
      >
        {/* Top edge highlight */}
        <div
          className="
            absolute top-0 inset-x-4 h-px
            bg-gradient-to-r from-transparent via-white/[0.05] to-transparent
          "
          aria-hidden="true"
        />

        {/* Hover glow — appears on hover */}
        <div
          className="
            absolute -inset-px rounded-[20px] -z-10 pointer-events-none
            opacity-0 group-hover:opacity-100
            bg-gradient-to-br from-[#DC2626]/[0.04] via-transparent to-[#EA580C]/[0.03]
            blur-xl transition-opacity duration-700
          "
          aria-hidden="true"
        />

        {/* Tag */}
        <Badge
          variant="outline"
          className="
            mb-5 sm:mb-6
            bg-[#DC2626]/[0.06] border-[#DC2626]/[0.12]
            text-[#DC2626] rounded-[4px]
            px-2 sm:px-2.5 py-0.5
            text-[9px] sm:text-[10px] font-bold
            uppercase tracking-[0.08em]
          "
        >
          {tag}
        </Badge>

        {/* Icon */}
        <div
          className="
            w-11 h-11 sm:w-12 sm:h-12
            rounded-[10px] sm:rounded-[12px]
            bg-[#19191F] border border-white/[0.04]
            flex items-center justify-center
            mb-5 sm:mb-6
            group-hover:bg-[#DC2626]/[0.08]
            group-hover:border-[#DC2626]/[0.15]
            group-hover:shadow-[0_0_20px_rgba(220,38,38,0.1)]
            transition-all duration-300
          "
        >
          <Icon
            className="
              h-5 w-5 sm:h-[22px] sm:w-[22px]
              text-[#71717A]
              group-hover:text-[#DC2626]
              transition-colors duration-300
            "
            strokeWidth={2.5}
          />
        </div>

        {/* Title */}
        <h3
          className="
            text-[17px] sm:text-[19px] lg:text-[21px]
            font-[700] tracking-[-0.01em]
            text-[#FAFAFA]
            mb-2.5 sm:mb-3
            group-hover:text-white
            transition-colors duration-300
          "
        >
          {title}
        </h3>

        {/* Description */}
        <p
          className="
            text-[13px] sm:text-[14px]
            text-[#71717A] leading-[1.7]
            group-hover:text-[#A1A1AA]
            transition-colors duration-300
          "
        >
          {description}
        </p>

        {/* Learn more link — appears on hover */}
        <div
          className="
            mt-5 sm:mt-6
            flex items-center gap-1.5
            text-[11px] sm:text-[12px]
            font-semibold uppercase tracking-[0.06em]
            text-[#52525B]
            group-hover:text-[#DC2626]
            transition-all duration-300
          "
        >
          <span>Learn more</span>
          <ArrowRight
            className="
              h-3 w-3
              translate-x-0 group-hover:translate-x-1
              transition-transform duration-300
            "
            strokeWidth={2.5}
          />
        </div>
      </div>
    </Fade>
  ),
);
FeatureCard.displayName = "FeatureCard";

/* ================================================================
   FEATURES SECTION
   ================================================================ */

export default function Features() {
  const [sectionRef, isVisible] = useInView(0.08);

  return (
    <section
      ref={sectionRef as RefObject<HTMLElement>}
      id="features"
      aria-label="Features"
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
          w-[700px] h-[500px] rounded-full pointer-events-none
          bg-[#DC2626]/[0.015] blur-[180px]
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
              Features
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
              Your Money,{" "}
              <span
                className="
                  bg-clip-text text-transparent
                  bg-gradient-to-r from-[#DC2626] to-[#EA580C]
                "
              >
                Fully Exposed
              </span>
            </h2>
          </Fade>

          {/* Subheading */}
          <Fade show={isVisible} delay={140}>
            <p
              className="
                text-[14px] sm:text-[16px]
                text-[#71717A] leading-[1.7]
                max-w-lg mx-auto
              "
            >
              Everything you need to see where your money goes — and kill the
              subscriptions bleeding you dry.
            </p>
          </Fade>
        </div>

        {/* ══════════════════════════════════════════════
            FEATURE CARDS — BENTO GRID
            ══════════════════════════════════════════════ */}
        <div
          className="
            grid grid-cols-1 md:grid-cols-2
            gap-3 sm:gap-4 lg:gap-5
          "
        >
          {FEATURES.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
              tag={feature.tag}
              icon={ICON_MAP[index % ICON_MAP.length]}
              index={index}
              show={isVisible}
            />
          ))}
        </div>

        {/* ══════════════════════════════════════════════
            BOTTOM BANNER — inside section
            ══════════════════════════════════════════════ */}
        <Fade show={isVisible} delay={650}>
          <div
            className="
              mt-10 sm:mt-14 lg:mt-16
              relative overflow-hidden
              bg-[#111115] rounded-[16px] sm:rounded-[20px]
              border border-white/[0.04]
              px-5 py-6
              sm:px-10 sm:py-8
              lg:px-14 lg:py-10
              flex flex-col sm:flex-row items-center
              justify-between gap-5
            "
          >
            {/* Banner top highlight */}
            <div
              className="
                absolute top-0 inset-x-6 h-px
                bg-gradient-to-r from-transparent via-white/[0.05] to-transparent
              "
              aria-hidden="true"
            />

            {/* Banner ambient glow */}
            <div
              className="
                absolute -bottom-20 -right-20
                w-60 h-60 rounded-full pointer-events-none
                bg-[#DC2626]/[0.04] blur-[80px]
              "
              aria-hidden="true"
            />

            <div className="text-center sm:text-left relative z-10">
              <h3
                className="
                  text-[16px] sm:text-[20px] lg:text-[24px]
                  font-[800] tracking-[-0.02em]
                  text-[#FAFAFA] mb-1.5
                "
              >
                💀 Ready to see the damage?
              </h3>
              <p
                className="
                  text-[12px] sm:text-[14px]
                  text-[#71717A]
                "
              >
                Scan your inbox in 30 seconds. No signup. No data leaves your
                browser.
              </p>
            </div>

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
                whitespace-nowrap
              "
            >
              <Zap className="h-3.5 w-3.5" strokeWidth={2.5} />
              Scan Now
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
            </button>
          </div>
        </Fade>
      </div>
    </section>
  );
}
