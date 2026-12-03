export type Brick = {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  alive: boolean;
};

export type Phase = "ready" | "playing" | "won" | "lost";

export type Game = {
  phase: Phase;
  width: number;
  height: number;
  ball: { x: number; y: number; vx: number; vy: number; r: number };
  paddle: { x: number; y: number; w: number; h: number };
  bricks: Brick[];
  score: number;
  lives: number;
};

const BRICK_H = 26;
const GAP = 8;
const PAD = 16;
const TOP = 56;
const START_SPEED = 320;
const MAX_SPEED = 640;
const SPEEDUP = 1.025;
const POINTS = 10;

export function layoutBricks({
  labels,
  width,
  measure,
}: {
  labels: readonly string[];
  width: number;
  measure: (label: string) => number;
}): Brick[] {
  const rows: { label: string; w: number }[][] = [[]];
  let rowWidth = 0;

  for (const label of labels) {
    const w = measure(label) + 24;
    const row = rows[rows.length - 1];
    if (row.length > 0 && rowWidth + GAP + w > width - PAD * 2) {
      rows.push([{ label, w }]);
      rowWidth = w;
    } else {
      row.push({ label, w });
      rowWidth += (row.length > 1 ? GAP : 0) + w;
    }
  }

  return rows.flatMap((row, rowIndex) => {
    const total = row.reduce((sum, b) => sum + b.w, 0) + GAP * (row.length - 1);
    let x = (width - total) / 2;
    return row.map(({ label, w }) => {
      const brick = { x, y: TOP + rowIndex * (BRICK_H + GAP), w, h: BRICK_H, label, alive: true };
      x += w + GAP;
      return brick;
    });
  });
}

function resetBall(game: Game): Game["ball"] {
  return {
    x: game.paddle.x + game.paddle.w / 2,
    y: game.paddle.y - 8,
    vx: 0,
    vy: 0,
    r: 6,
  };
}

export function createGame({
  width,
  height,
  bricks,
}: {
  width: number;
  height: number;
  bricks: Brick[];
}): Game {
  const paddle = { x: width / 2 - 48, y: height - 28, w: 96, h: 8 };
  const game: Game = {
    phase: "ready",
    width,
    height,
    paddle,
    bricks,
    score: 0,
    lives: 3,
    ball: { x: 0, y: 0, vx: 0, vy: 0, r: 6 },
  };
  game.ball = resetBall(game);
  return game;
}

export function movePaddle(game: Game, centerX: number): void {
  const max = game.width - game.paddle.w;
  game.paddle.x = Math.min(max, Math.max(0, centerX - game.paddle.w / 2));
}

export function launch(game: Game): void {
  if (game.phase !== "ready") return;
  const angle = (Math.random() * 0.6 - 0.3) - Math.PI / 2;
  game.ball.vx = Math.cos(angle) * START_SPEED;
  game.ball.vy = Math.sin(angle) * START_SPEED;
  game.phase = "playing";
}

function speedUp(ball: Game["ball"]): void {
  const speed = Math.hypot(ball.vx, ball.vy);
  const next = Math.min(MAX_SPEED, speed * SPEEDUP);
  ball.vx = (ball.vx / speed) * next;
  ball.vy = (ball.vy / speed) * next;
}

function hitBrick(ball: Game["ball"], brick: Brick): boolean {
  const nearestX = Math.max(brick.x, Math.min(ball.x, brick.x + brick.w));
  const nearestY = Math.max(brick.y, Math.min(ball.y, brick.y + brick.h));
  return Math.hypot(ball.x - nearestX, ball.y - nearestY) <= ball.r;
}

export function step(game: Game, dt: number): void {
  const { ball, paddle } = game;

  if (game.phase !== "playing") {
    if (game.phase === "ready") game.ball = resetBall(game);
    return;
  }

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  if (ball.x - ball.r < 0 || ball.x + ball.r > game.width) {
    ball.vx = -ball.vx;
    ball.x = Math.min(game.width - ball.r, Math.max(ball.r, ball.x));
  }
  if (ball.y - ball.r < 0) {
    ball.vy = Math.abs(ball.vy);
    ball.y = ball.r;
  }

  const onPaddle =
    ball.vy > 0 &&
    ball.y + ball.r >= paddle.y &&
    ball.y - ball.r <= paddle.y + paddle.h &&
    ball.x >= paddle.x - ball.r &&
    ball.x <= paddle.x + paddle.w + ball.r;
  if (onPaddle) {
    const offset = (ball.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
    const speed = Math.hypot(ball.vx, ball.vy);
    const angle = -Math.PI / 2 + offset * (Math.PI / 3);
    ball.vx = Math.cos(angle) * speed;
    ball.vy = Math.sin(angle) * speed;
    ball.y = paddle.y - ball.r;
  }

  const brick = game.bricks.find((b) => b.alive && hitBrick(ball, b));
  if (brick) {
    brick.alive = false;
    game.score += POINTS;
    const fromSide =
      ball.x < brick.x || ball.x > brick.x + brick.w;
    if (fromSide) ball.vx = -ball.vx;
    else ball.vy = -ball.vy;
    speedUp(ball);
    if (game.bricks.every((b) => !b.alive)) game.phase = "won";
  }

  if (ball.y - ball.r > game.height) {
    game.lives -= 1;
    game.phase = game.lives > 0 ? "ready" : "lost";
    game.ball = resetBall(game);
  }
}
