"use client";

import { useEffect, useRef, useState } from "react";

import {
  createGame,
  launch,
  layoutBricks,
  movePaddle,
  step,
  type Game,
  type Phase,
} from "@/lib/game/breakout";
import { skills } from "@/data/profile";

const WIDTH = 640;
const HEIGHT = 440;

type Hud = { phase: Phase; score: number; lives: number };

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function brickFont(): string {
  return `500 12px ${getComputedStyle(document.body).fontFamily}`;
}

function newGame(ctx: CanvasRenderingContext2D): Game {
  ctx.font = brickFont();
  const labels = skills.map((skill) => skill.name);
  const bricks = layoutBricks({
    labels: [...labels, ...labels],
    width: WIDTH,
    measure: (label) => ctx.measureText(label).width,
  });
  return createGame({ width: WIDTH, height: HEIGHT, bricks });
}

function draw(ctx: CanvasRenderingContext2D, game: Game): void {
  const fg = cssVar("--foreground");
  const muted = cssVar("--muted-foreground");
  const border = cssVar("--border");

  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.font = brickFont();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (const brick of game.bricks) {
    if (!brick.alive) continue;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(brick.x + 0.5, brick.y + 0.5, brick.w - 1, brick.h - 1, brick.h / 2);
    ctx.stroke();
    ctx.fillStyle = muted;
    ctx.fillText(brick.label, brick.x + brick.w / 2, brick.y + brick.h / 2 + 0.5);
  }

  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.roundRect(game.paddle.x, game.paddle.y, game.paddle.w, game.paddle.h, game.paddle.h / 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(game.ball.x, game.ball.y, game.ball.r, 0, Math.PI * 2);
  ctx.fill();
}

const MESSAGES: Record<Phase, string | null> = {
  ready: "Click, tap, or press Space to launch",
  playing: null,
  won: "Stack cleared. Press Space to play again",
  lost: "Game over. Press Space to play again",
};

export default function StackBreakout() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gameRef = useRef<Game | null>(null);
  const [hud, setHud] = useState<Hud>({ phase: "ready", score: 0, lives: 3 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = WIDTH * dpr;
    canvas.height = HEIGHT * dpr;
    ctx.scale(dpr, dpr);
    gameRef.current = newGame(ctx);

    let frame = 0;
    let last = performance.now();
    let shown = "";

    const tick = (now: number) => {
      const game = gameRef.current;
      if (game) {
        step(game, Math.min(0.033, (now - last) / 1000));
        draw(ctx, game);
        const key = `${game.phase}:${game.score}:${game.lives}`;
        if (key !== shown) {
          shown = key;
          setHud({ phase: game.phase, score: game.score, lives: game.lives });
        }
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const held = { left: false, right: false };
    const nudge = window.setInterval(() => {
      const game = gameRef.current;
      if (!game) return;
      const dir = Number(held.right) - Number(held.left);
      if (dir !== 0) movePaddle(game, game.paddle.x + game.paddle.w / 2 + dir * 9);
    }, 16);

    const onKey = (event: KeyboardEvent) => {
      const down = event.type === "keydown";
      if (event.key === "ArrowLeft") held.left = down;
      if (event.key === "ArrowRight") held.right = down;
      if (down && event.key === " ") {
        event.preventDefault();
        primary();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);

    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(nudge);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
    };

    function primary() {
      const game = gameRef.current;
      if (!game || !ctx) return;
      if (game.phase === "won" || game.phase === "lost") {
        gameRef.current = newGame(ctx);
        return;
      }
      launch(game);
    }
  }, []);

  const toCanvasX = (clientX: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    return rect ? ((clientX - rect.left) / rect.width) * WIDTH : 0;
  };

  const message = MESSAGES[hud.phase];

  return (
    <div className="w-full max-w-[640px]">
      <div className="mb-3 flex items-baseline justify-between text-sm">
        <span className="font-medium text-foreground tabular-nums">
          Score {hud.score}
        </span>
        <span className="text-muted-foreground tabular-nums" aria-label={`${hud.lives} lives left`}>
          {"●".repeat(hud.lives)}
          {"○".repeat(Math.max(0, 3 - hud.lives))}
        </span>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          aria-label="Stack Breakout game. Move the paddle with the mouse or arrow keys."
          role="img"
          onPointerMove={(event) => {
            const game = gameRef.current;
            if (game) movePaddle(game, toCanvasX(event.clientX));
          }}
          onPointerDown={(event) => {
            const game = gameRef.current;
            if (!game) return;
            movePaddle(game, toCanvasX(event.clientX));
            if (game.phase === "won" || game.phase === "lost") {
              const ctx = canvasRef.current?.getContext("2d");
              if (ctx) gameRef.current = newGame(ctx);
              return;
            }
            launch(game);
          }}
          className="aspect-[640/440] w-full touch-none rounded-xl border border-border"
        />
        {message && (
          <p
            aria-live="polite"
            className="pointer-events-none absolute inset-x-0 bottom-16 text-center text-sm text-muted-foreground"
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
