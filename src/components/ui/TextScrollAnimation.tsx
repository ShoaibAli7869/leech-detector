"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import ReactLenis from "lenis/react";
import React, { useRef } from "react";
import { DollarSign, TrendingDown, Shield, Zap } from "lucide-react";

type CharacterProps = {
  char: string;
  index: number;
  centerIndex: number;
  scrollYProgress: any;
};

const SubscriptionCharacter = ({
  char,
  index,
  centerIndex,
  scrollYProgress,
}: CharacterProps) => {
  const isSpace = char === " ";
  const distanceFromCenter = index - centerIndex;

  const x = useTransform(
    scrollYProgress,
    [0, 0.5],
    [distanceFromCenter * 60, 0],
  );
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.7, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [0.3, 1]);
  const y = useTransform(
    scrollYProgress,
    [0, 0.5],
    [Math.abs(distanceFromCenter) * 30, 0],
  );

  return (
    <motion.span
      className={`inline-block text-5xl md:text-6xl font-bold ${
        isSpace ? "w-6" : "text-foreground"
      }`}
      style={{
        x,
        scale,
        opacity,
        y,
        transformOrigin: "center",
      }}
    >
      {char}
    </motion.span>
  );
};

const IconCharacter = ({
  icon: Icon,
  index,
  centerIndex,
  scrollYProgress,
}: {
  icon: React.ElementType;
  index: number;
  centerIndex: number;
  scrollYProgress: any;
}) => {
  const distanceFromCenter = index - centerIndex;

  const x = useTransform(
    scrollYProgress,
    [0, 0.5],
    [distanceFromCenter * 80, 0],
  );
  const scale = useTransform(scrollYProgress, [0, 0.5], [0.6, 1]);
  const rotate = useTransform(
    scrollYProgress,
    [0, 0.5],
    [distanceFromCenter * 20, 0],
  );
  const y = useTransform(
    scrollYProgress,
    [0, 0.5],
    [-Math.abs(distanceFromCenter) * 40, 0],
  );

  return (
    <motion.div
      className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-white/90 to-white/70 dark:from-slate-800/90 dark:to-slate-700/70 border-2 border-slate-200/50 dark:border-slate-600/50 shadow-lg mx-2"
      style={{
        x,
        scale,
        rotate,
        y,
        transformOrigin: "center",
      }}
    >
      <Icon className="h-10 w-10 text-accent" />
    </motion.div>
  );
};

const SubscriptionScrollAnimation = () => {
  const targetRef = useRef<HTMLDivElement | null>(null);
  const targetRef2 = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: targetRef,
  });
  const { scrollYProgress: scrollYProgress2 } = useScroll({
    target: targetRef2,
  });

  const text = "take back control";
  const characters = text.split("");
  const centerIndex = Math.floor(characters.length / 2);

  const icons = [DollarSign, TrendingDown, Shield, Zap];
  const iconCenterIndex = Math.floor(icons.length / 2);

  return (
    <ReactLenis root>
      <main className="w-full bg-gradient-to-b from-background to-slate-50/30 dark:to-slate-900/10">
        <div className="absolute left-1/2 top-8 z-10 grid -translate-x-1/2 content-start justify-items-center gap-6 text-center">
          <span className="relative max-w-[12ch] text-xs uppercase leading-tight opacity-60 after:absolute after:left-1/2 after:top-full after:h-16 after:w-px after:bg-gradient-to-b after:from-accent/30 after:to-transparent after:content-['']">
            Scroll to animate
          </span>
        </div>
        
        <div
          ref={targetRef}
          className="relative box-border flex h-[150vh] items-center justify-center gap-[2vw] overflow-hidden p-[2vw]"
        >
          <div className="w-full max-w-5xl text-center">
            <div className="mb-12">
              <h3 className="text-2xl md:text-3xl font-medium text-muted-foreground mb-4">
                Visualize your savings journey
              </h3>
              <div className="flex items-center justify-center gap-3 text-lg text-muted-foreground">
                <Bracket className="h-8 text-muted-foreground" />
                <span className="font-medium">
                  from forgotten charges to financial freedom
                </span>
                <Bracket className="h-8 scale-x-[-1] text-muted-foreground" />
              </div>
            </div>
            <div
              className="text-5xl md:text-7xl lg:text-8xl font-bold uppercase tracking-tighter"
              style={{
                perspective: "500px",
              }}
            >
              {characters.map((char, index) => (
                <SubscriptionCharacter
                  key={index}
                  char={char}
                  index={index}
                  centerIndex={centerIndex}
                  scrollYProgress={scrollYProgress}
                />
              ))}
            </div>
            <p className="mt-12 text-lg text-muted-foreground max-w-2xl mx-auto">
              Watch as your subscription costs transform into meaningful savings with our interactive visualization.
            </p>
          </div>
        </div>
        
        <div
          ref={targetRef2}
          className="relative -mt-[50vh] box-border flex h-[150vh] flex-col items-center justify-center gap-[2vw] overflow-hidden p-[2vw]"
        >
          <div className="w-full max-w-5xl text-center">
            <div className="mb-12">
              <h3 className="text-2xl md:text-3xl font-medium text-muted-foreground mb-4">
                Key benefits in motion
              </h3>
              <div className="flex items-center justify-center gap-3 text-lg text-muted-foreground">
                <Bracket className="h-8 text-muted-foreground" />
                <span className="font-medium">
                  see how each feature helps you save
                </span>
                <Bracket className="h-8 scale-x-[-1] text-muted-foreground" />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4">
              {icons.map((Icon, index) => (
                <IconCharacter
                  key={index}
                  icon={Icon}
                  index={index}
                  centerIndex={iconCenterIndex}
                  scrollYProgress={scrollYProgress2}
                />
              ))}
            </div>
            <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-4">
                <h4 className="font-bold text-foreground mb-2">Cost Tracking</h4>
                <p className="text-sm text-muted-foreground">Monitor every subscription expense</p>
              </div>
              <div className="text-center p-4">
                <h4 className="font-bold text-foreground mb-2">Savings Growth</h4>
                <p className="text-sm text-muted-foreground">Watch your savings accumulate</p>
              </div>
              <div className="text-center p-4">
                <h4 className="font-bold text-foreground mb-2">Privacy First</h4>
                <p className="text-sm text-muted-foreground">100% local processing</p>
              </div>
              <div className="text-center p-4">
                <h4 className="font-bold text-foreground mb-2">Instant Results</h4>
                <p className="text-sm text-muted-foreground">Quick subscription analysis</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </ReactLenis>
  );
};

export { SubscriptionScrollAnimation as Skiper31 };

const Bracket = ({ className }: { className: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 27 78"
      className={className}
    >
      <path
        fill="currentColor"
        d="M26.52 77.21h-5.75c-6.83 0-12.38-5.56-12.38-12.38V48.38C8.39 43.76 4.63 40 .01 40v-4c4.62 0 8.38-3.76 8.38-8.38V12.4C8.38 5.56 13.94 0 20.77 0h5.75v4h-5.75c-4.62 0-8.38 3.76-8.38 8.38V27.6c0 4.34-2.25 8.17-5.64 10.38 3.39 2.21 5.64 6.04 5.64 10.38v16.45c0 4.62 3.76 8.38 8.38 8.38h5.75v4.02Z"
      ></path>
    </svg>
  );
};
