"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import ReactLenis from "lenis/react";
import React, { useRef } from "react";

const projects = [
  {
    title: "Netflix Subscription",
    src: "/next.svg",
    description: "Monthly streaming service",
  },
  {
    title: "Spotify Premium",
    src: "/vercel.svg",
    description: "Music streaming subscription",
  },
  {
    title: "Adobe Creative Cloud",
    src: "/file.svg",
    description: "Creative software suite",
  },
  {
    title: "Amazon Prime",
    src: "/globe.svg",
    description: "Shopping and streaming",
  },
  {
    title: "Microsoft 365",
    src: "/window.svg",
    description: "Productivity software",
  },
];

const StickyCard_001 = ({
  i,
  title,
  src,
  description,
  progress,
  range,
  targetScale,
}: {
  i: number;
  title: string;
  src: string;
  description: string;
  progress: any;
  range: [number, number];
  targetScale: number;
}) => {
  const container = useRef<HTMLDivElement>(null);

  const scale = useTransform(progress, range, [1, targetScale]);
  const opacity = useTransform(progress, range, [0.5, 1]);
  const rotate = useTransform(progress, range, [-5, 0]);

  return (
    <div
      ref={container}
      className="sticky top-0 flex items-center justify-center"
    >
      <motion.div
        style={{
          scale,
          opacity,
          rotate,
          top: `calc(-5vh + ${i * 20 + 250}px)`,
        }}
        className="rounded-3xl relative -top-1/4 flex h-[320px] w-[520px] origin-top flex-col overflow-hidden bg-gradient-to-br from-white/90 to-white/70 dark:from-slate-800/90 dark:to-slate-700/70 backdrop-blur-sm border-2 border-slate-200/50 dark:border-slate-600/50 shadow-2xl"
      >
        <div className="flex-1 p-8 flex flex-col">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent/20 to-accent/10 flex items-center justify-center">
              <img src={src} alt={title} className="h-10 w-10" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-foreground">{title}</h3>
              <p className="text-muted-foreground text-sm">{description}</p>
            </div>
          </div>
          <div className="flex-1">
            <div className="mb-4">
              <div className="flex justify-between text-sm text-muted-foreground mb-1">
                <span>Monthly Cost</span>
                <span className="font-medium text-foreground">$15.99</span>
              </div>
              <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-accent to-accent/70"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1, delay: i * 0.2 }}
                />
              </div>
            </div>
            <div className="mb-4">
              <div className="flex justify-between text-sm text-muted-foreground mb-1">
                <span>Annual Cost</span>
                <span className="font-medium text-foreground">$191.88</span>
              </div>
              <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-rose-500 to-rose-400"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1, delay: i * 0.2 + 0.3 }}
                />
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-4 border-t border-slate-200/50 dark:border-slate-600/50">
            <span className="text-sm text-muted-foreground">Status: Active</span>
            <button className="px-4 py-2 rounded-full bg-gradient-to-r from-accent to-accent/80 text-white text-sm font-medium hover:shadow-lg transition-shadow">
              Manage Subscription
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const Skiper16 = () => {
  const container = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end end"],
  });

  return (
    <ReactLenis root>
      <main
        ref={container}
        className="relative flex w-full flex-col items-center justify-center pb-[100vh] pt-[50vh]"
      >
        <div className="absolute left-1/2 top-[10%] grid -translate-x-1/2 content-start justify-items-center gap-6 text-center">
          <span className="after:from-background after:to-foreground relative max-w-[12ch] text-xs uppercase leading-tight opacity-40 after:absolute after:left-1/2 after:top-full after:h-16 after:w-px after:bg-gradient-to-b after:content-['']">
            scroll down to see card stack
          </span>
        </div>
        {projects.map((project, i) => {
          const targetScale = Math.max(
            0.5,
            1 - (projects.length - i - 1) * 0.1,
          );
          return (
            <StickyCard_001
              key={`p_${i}`}
              i={i}
              title={project.title}
              src={project.src}
              description={project.description}
              progress={scrollYProgress}
              range={[i * 0.25, 1]}
              targetScale={targetScale}
            />
          );
        })}
      </main>
    </ReactLenis>
  );
};

export { Skiper16, StickyCard_001 };

/**
 * Skiper 16 StickyCard_001 — React + Framer Motion
 * We respect the original creators. This is an inspired rebuild with our own taste and does not claim any ownership.
 *
 * License & Usage:
 * - Free to use and modify in both personal and commercial projects.
 * - Attribution to Skiper UI is required when using the free version.
 * - No attribution required with Skiper UI Pro.
 *
 * Feedback and contributions are welcome.
 *
 * Author: @gurvinder-singh02
 * Website: https://gxuri.in
 * Twitter: https://x.com/Gur__vi
 */
