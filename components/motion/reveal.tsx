import { Fragment, type ElementType, type ReactNode } from "react";

import { cn } from "@/lib/utils";

function delayStyle(seconds: number) {
  return seconds > 0 ? { animationDelay: `${seconds}s` } : undefined;
}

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
    <div className={cn("rise-in", className)} style={delayStyle(delay)}>
      {children}
    </div>
  );
}

export function Settle({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={cn("settle-in", className)} style={delayStyle(delay)}>
      {children}
    </div>
  );
}

export function MaskText({
  text,
  as: Tag = "span",
  className,
  delay = 0,
  stagger = 0.08,
  splitLetters = false,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  stagger?: number;
  splitLetters?: boolean;
}) {
  const words = text.split(" ");

  return (
    <Tag className={className} aria-label={text}>
      <span aria-hidden className="inline">
        {words.map((word, i) => (
          <Fragment key={`${word}-${i}`}>
            {i > 0 ? " " : null}
            <span className="inline-block pb-[0.08em] align-bottom [clip-path:inset(-1em_-0.5em_0_-0.5em)]">
              <span
                className="mask-word inline-block"
                style={delayStyle(delay + i * stagger)}
              >
                {splitLetters
                  ? Array.from(word, (letter, j) => (
                      <span key={j} className="name-letter">
                        {letter}
                      </span>
                    ))
                  : word}
              </span>
            </span>
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}

export function InView({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn("in-view", className)}>{children}</div>;
}

export function SectionHeading({
  title,
  className,
  reveal = true,
}: {
  title: string;
  className?: string;
  reveal?: boolean;
}) {
  return (
    <h2
      className={cn(
        reveal && "in-view heading-wipe",
        "mb-6 text-2xl font-semibold tracking-tight text-foreground",
        className
      )}
    >
      {title}
    </h2>
  );
}
