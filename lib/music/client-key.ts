function ipv6Prefix(ip: string): string {
  const [head, tail = ""] = ip.split("::");
  const headGroups = head ? head.split(":") : [];
  const tailGroups = ip.includes("::") && tail ? tail.split(":") : [];
  const missing = 8 - headGroups.length - tailGroups.length;
  const groups = ip.includes("::")
    ? [...headGroups, ...Array<string>(missing).fill("0"), ...tailGroups]
    : headGroups;
  return `${groups.slice(0, 4).join(":")}::/64`;
}

export function clientKey({
  forwardedFor,
  realIp,
}: {
  forwardedFor: string | null;
  realIp: string | null;
}): string {
  const nearestHop = forwardedFor?.split(",").at(-1)?.trim();
  const ip = realIp?.trim() || nearestHop;
  if (!ip) return "anonymous";
  return ip.includes(":") ? ipv6Prefix(ip) : ip;
}
