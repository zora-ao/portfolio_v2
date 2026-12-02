"use client";

import type { ElementType, ReactNode } from "react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { EASE_EXPO, maskReveal } from "@/lib/animations";

/**
 * Part of the single page-load sequence in the sidebar: fades its
 * content up after `delay`. Content further down the page is not
 * animated on scroll; the intro is the one orchestrated moment.
 */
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

/**
 * Splits text into words that each rise out of their own clipping
 * mask. Plays on mount, so it is meant for above-the-fold intros.
 */
export function MaskText({
  text,
  as: Tag = "span",
  className,
  delay = 0,
  stagger = 0.08,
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

/** Plain sentence-case section heading. */
export function SectionHeading({
  title,
  className,
}: {
  title: string;
  className?: string;
}) {
  return (
    <h2
      className={cn(
        "mb-10 text-2xl font-semibold tracking-tight text-foreground",
        className
      )}
    >
      {title}
    </h2>
  );
}
