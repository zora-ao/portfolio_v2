"use client";

import { useEffect, useRef, useState, type ElementType, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils";
import { EASE_EXPO, maskReveal } from "@/lib/animations";

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: EASE_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=?";
const LOWER = "abcdefghijklmnopqrstuvwxyz#%&*+=?";
const SCRAMBLE_MS = 550;
const FRAME_MS = 35;

function scrambleWord({ word, progress }: { word: string; progress: number }): string {
  const settled = Math.floor(word.length * progress);
  return [...word]
    .map((char, index) => {
      if (index < settled) return char;
      const pool = char === char.toLowerCase() ? LOWER : UPPER;
      return pool[Math.floor(Math.random() * pool.length)];
    })
    .join("");
}

function useScramble({ words, enabled }: { words: string[]; enabled: boolean }) {
  const [overlay, setOverlay] = useState<string[] | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearInterval(timer.current);
    },
    []
  );

  const start = () => {
    if (!enabled || timer.current !== null) return;
    const began = performance.now();
    const id = window.setInterval(() => {
      const progress = (performance.now() - began) / SCRAMBLE_MS;
      if (progress >= 1) {
        window.clearInterval(id);
        timer.current = null;
        setOverlay(null);
        return;
      }
      setOverlay(words.map((word) => scrambleWord({ word, progress })));
    }, FRAME_MS);
    timer.current = id;
  };

  return { overlay, start };
}

export function MaskText({
  text,
  as: Tag = "span",
  className,
  delay = 0,
  stagger = 0.08,
  scramble = false,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  stagger?: number;
  scramble?: boolean;
}) {
  const words = text.split(" ");
  const reduce = useReducedMotion();
  const { overlay, start } = useScramble({ words, enabled: scramble && !reduce });

  return (
    <Tag className={className} aria-label={text} onMouseEnter={start}>
      <motion.span
        aria-hidden
        initial="hidden"
        animate="visible"
        transition={{ staggerChildren: stagger, delayChildren: delay }}
        className="inline"
      >
        {words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            className="inline-block overflow-hidden pb-[0.08em] align-bottom"
          >
            <motion.span variants={maskReveal} className="relative inline-block">
              <span className={overlay ? "invisible" : undefined}>{word}</span>
              {overlay && (
                <span className="absolute top-0 left-0 whitespace-nowrap">
                  {overlay[i]}
                </span>
              )}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}

function useInViewMotion(delay: number) {
  const reduce = useReducedMotion();
  return {
    initial: reduce ? false : { opacity: 0, y: 16, filter: "blur(6px)" },
    whileInView: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transitionEnd: { filter: "none" },
    },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.8, delay, ease: EASE_EXPO },
  } as const;
}

export function InView({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div {...useInViewMotion(delay)} className={className}>
      {children}
    </motion.div>
  );
}

export function SectionHeading({
  title,
  className,
}: {
  title: string;
  className?: string;
}) {
  return (
    <motion.h2
      {...useInViewMotion(0)}
      className={cn(
        "mb-10 text-2xl font-semibold tracking-tight text-foreground",
        className
      )}
    >
      {title}
    </motion.h2>
  );
}
