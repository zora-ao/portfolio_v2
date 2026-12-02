"use client";

import type { ElementType, ReactNode } from "react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { EASE_EXPO, maskReveal } from "@/lib/animations";

/**
 * Fades content up once, the first time it scrolls into view.
 * Pass `mount` for content that never scrolls (the sticky sidebar),
 * so it plays on load instead of waiting for an in-view trigger.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  mount = false,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  mount?: boolean;
}) {
  const shown = { opacity: 1, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      {...(mount
        ? { animate: shown }
        : {
            whileInView: shown,
            viewport: { once: true, margin: "-10% 0px" },
          })}
      transition={{ duration: 0.6, delay, ease: EASE_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Splits text into words that each rise out of their own clipping
 * mask. Plays on mount, so it is meant for above-the-fold intros.
 */
export function MaskText({
  text,
  as: Tag = "span",
  className,
  delay = 0,
  stagger = 0.06,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  stagger?: number;
}) {
  const words = text.split(" ");

  return (
    <Tag className={className} aria-label={text}>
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
            <motion.span variants={maskReveal} className="inline-block">
              {word}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}

/** Mono section label ("01 — About") that wipes in from the left. */
export function SectionHeading({
  index,
  title,
  className,
}: {
  index: string;
  title: string;
  className?: string;
}) {
  return (
    <motion.h2
      initial={{ clipPath: "inset(0 100% 0 0)" }}
      whileInView={{ clipPath: "inset(0 0% 0 0)" }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.9, ease: EASE_EXPO }}
      className={cn(
        "mb-10 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground",
        className
      )}
    >
      <span className="text-brand">{index}</span> — {title}
    </motion.h2>
  );
}
