"use client";

import type { PointerEvent, ReactNode } from "react";

import { cn } from "@/lib/utils";

const PULL = 0.35;

function pull(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== "mouse") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - (rect.left + rect.width / 2)) * PULL;
  const y = (event.clientY - (rect.top + rect.height / 2)) * PULL;
  event.currentTarget.style.translate = `${x}px ${y}px`;
}

function release(event: PointerEvent<HTMLAnchorElement>) {
  event.currentTarget.style.translate = "";
}

export default function MagneticLink({
  href,
  label,
  className,
  children,
}: {
  href: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      onPointerMove={pull}
      onPointerLeave={release}
      className={cn(
        "group relative isolate inline-flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-border text-muted-foreground transition-[translate,scale,color,border-color] duration-300 ease-(--ease-expo) motion-reduce:transition-colors hover:border-foreground hover:text-background focus-visible:border-foreground focus-visible:text-background focus-visible:outline-none active:scale-[0.92]",
        "before:absolute before:inset-0 before:-z-10 before:scale-0 before:rounded-full before:bg-foreground before:transition-transform before:duration-300 motion-reduce:before:transition-none before:ease-(--ease-expo) before:content-[''] hover:before:scale-100 focus-visible:before:scale-100",
        className
      )}
    >
      {children}
    </a>
  );
}
