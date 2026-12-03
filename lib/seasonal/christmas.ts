const DECEMBER = 11;
const CHRISTMAS = 25;

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export type ChristmasCountdown =
  | { kind: "off-season" }
  | { kind: "counting"; days: number; hours: number; minutes: number; seconds: number }
  | { kind: "christmas" }
  | { kind: "after" };

export function christmasCountdown(now: Date): ChristmasCountdown {
  if (now.getMonth() !== DECEMBER) return { kind: "off-season" };
  if (now.getDate() === CHRISTMAS) return { kind: "christmas" };
  if (now.getDate() > CHRISTMAS) return { kind: "after" };

  const remaining =
    Math.floor(
      (new Date(now.getFullYear(), DECEMBER, CHRISTMAS).getTime() - now.getTime()) / SECOND
    ) * SECOND;
  return {
    kind: "counting",
    days: Math.floor(remaining / DAY),
    hours: Math.floor((remaining % DAY) / HOUR),
    minutes: Math.floor((remaining % HOUR) / MINUTE),
    seconds: Math.floor((remaining % MINUTE) / SECOND),
  };
}
