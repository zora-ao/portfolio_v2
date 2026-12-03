const UNITS = [
  { name: "day", seconds: 86_400 },
  { name: "hour", seconds: 3_600 },
  { name: "minute", seconds: 60 },
] as const;

export function pickedAgo({
  pickedAt,
  now,
}: {
  pickedAt: string;
  now: Date;
}): string {
  const elapsedSeconds = (now.getTime() - new Date(pickedAt).getTime()) / 1000;

  for (const unit of UNITS) {
    const count = Math.floor(elapsedSeconds / unit.seconds);
    if (count >= 1) return `${count} ${unit.name}${count === 1 ? "" : "s"} ago`;
  }

  return "just now";
}
