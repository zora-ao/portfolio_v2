"use client";

import { useEffect, useRef, type ReactNode } from "react";

const RADIUS = 110;
const RIPPLE_MS_PER_PX = 1.2;

type Point = { x: number; y: number };

export default function ReactiveName({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const letters = Array.from(root.querySelectorAll<HTMLElement>(".name-letter"));
    let centers: Point[] = [];
    let pointer: Point | null = null;
    let frame = 0;

    const measure = () => {
      centers = letters.map((letter) => {
        const rect = letter.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      });
    };

    const apply = () => {
      frame = 0;
      letters.forEach((letter, index) => {
        const center = centers[index];
        let lift = 0;
        if (pointer && center) {
          const distance = Math.hypot(pointer.x - center.x, (pointer.y - center.y) * 1.5);
          lift = Math.max(0, 1 - distance / RADIUS) ** 2;
        }
        letter.style.setProperty("--lift", lift.toFixed(3));
      });
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduce.matches) return;
      measure();
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduce.matches) return;
      if (centers.length === 0) measure();
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    };

    const onLeave = () => {
      pointer = null;
      centers = [];
      schedule();
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || reduce.matches) return;
      measure();
      letters.forEach((letter, index) => {
        const distance = Math.abs((centers[index]?.x ?? event.clientX) - event.clientX);
        letter.style.setProperty("--ripple-delay", `${Math.round(distance * RIPPLE_MS_PER_PX)}ms`);
      });
      root.classList.remove("name-ripple");
      void root.offsetWidth;
      root.classList.add("name-ripple");
    };

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
