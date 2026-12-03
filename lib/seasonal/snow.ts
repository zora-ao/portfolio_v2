export type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  alpha: number;
  phase: number;
  sway: number;
  drift: number;
};

export type Breeze = { x: number; y: number; vx: number };

const DECEMBER = 11;
const BREEZE_RADIUS = 140;
const BREEZE_PUSH = 2;
const MAX_DRIFT = 90;
const DRIFT_DECAY = 1.5;

export function isSnowSeason(date: Date): boolean {
  return date.getMonth() === DECEMBER;
}

export function resolveSnow({
  inSeason,
  stored,
}: {
  inSeason: boolean;
  stored: string | null;
}): boolean {
  return inSeason && stored !== "off";
}

function makeFlake({
  width,
  y,
  random,
}: {
  width: number;
  y: number;
  random: () => number;
}): Flake {
  const depth = random();
  return {
    x: random() * width,
    y,
    r: 1 + depth * 1.5,
    speed: 14 + depth * 36,
    alpha: 0.15 + depth * 0.35,
    phase: random() * Math.PI * 2,
    sway: 4 + depth * 10,
    drift: 0,
  };
}

export function createFlakes({
  count,
  width,
  height,
  random,
}: {
  count: number;
  width: number;
  height: number;
  random: () => number;
}): Flake[] {
  return Array.from({ length: count }, () =>
    makeFlake({ width, y: random() * height, random })
  );
}

export function stepFlakes({
  flakes,
  dt,
  width,
  height,
  breeze,
  random,
}: {
  flakes: Flake[];
  dt: number;
  width: number;
  height: number;
  breeze: Breeze | null;
  random: () => number;
}): void {
  const decay = Math.exp(-dt * DRIFT_DECAY);

  for (const flake of flakes) {
    if (breeze) {
      const distance = Math.hypot(flake.x - breeze.x, flake.y - breeze.y);
      if (distance < BREEZE_RADIUS) {
        const falloff = 1 - distance / BREEZE_RADIUS;
        flake.drift += breeze.vx * falloff * BREEZE_PUSH * dt;
        flake.drift = Math.max(-MAX_DRIFT, Math.min(MAX_DRIFT, flake.drift));
      }
    }

    flake.phase += dt * 0.8;
    flake.y += flake.speed * dt;
    flake.x += (Math.sin(flake.phase) * flake.sway + flake.drift) * dt;
    flake.drift *= decay;

    if (flake.y - flake.r > height) {
      Object.assign(flake, makeFlake({ width, y: -flake.r * 2, random }));
    }
    if (flake.x < -flake.r) flake.x += width + flake.r * 2;
    if (flake.x > width + flake.r) flake.x -= width + flake.r * 2;
  }
}
