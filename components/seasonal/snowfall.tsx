"use client";

import { useEffect, useRef } from "react";

import { createFlakes, stepFlakes, type Breeze, type Flake } from "@/lib/seasonal/snow";

const MAX_DPR = 1.5;
const STILL_COUNT = 24;
const BREEZE_DECAY = 6;

function flakeCount(width: number, height: number): number {
  return Math.round(Math.min(120, Math.max(60, (width * height) / 12000)));
}

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const color =
      getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim() ||
      "#ffffff";

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    const breeze: Breeze = { x: 0, y: 0, vx: 0 };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      for (const flake of flakes) {
        ctx.globalAlpha = flake.alpha;
        ctx.beginPath();
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = createFlakes({
        count: still ? STILL_COUNT : flakeCount(width, height),
        width,
        height,
        random: Math.random,
      });
      draw();
    };

    resize();
    window.addEventListener("resize", resize);
    if (still) return () => window.removeEventListener("resize", resize);

    let lastPointer: { x: number; t: number } | null = null;
    const onPointer = (event: PointerEvent) => {
      const now = performance.now();
      if (lastPointer && now > lastPointer.t) {
        const speed = ((event.clientX - lastPointer.x) / (now - lastPointer.t)) * 1000;
        breeze.vx = breeze.vx * 0.6 + speed * 0.4;
      }
      breeze.x = event.clientX;
      breeze.y = event.clientY;
      lastPointer = { x: event.clientX, t: now };
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      breeze.vx *= Math.exp(-dt * BREEZE_DECAY);
      stepFlakes({
        flakes,
        dt,
        width,
        height,
        breeze: Math.abs(breeze.vx) > 1 ? breeze : null,
        random: Math.random,
      });
      draw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
