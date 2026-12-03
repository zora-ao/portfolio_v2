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
      <span aria-hidden className="inline">
        {words.map((word, i) => (
          <Fragment key={`${word}-${i}`}>
            {i > 0 ? " " : null}
            <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
              <span
                className="mask-word inline-block"
                style={delayStyle(delay + i * stagger)}
              >
                {word}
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
        reveal && "in-view",
        "mb-10 text-2xl font-semibold tracking-tight text-foreground",
        className
      )}
    >
      {title}
    </h2>
  );
}
