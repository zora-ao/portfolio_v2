const ITUNES = "https://itunes.apple.com";

export function lookupUrl(ids: readonly number[]): string {
  const params = new URLSearchParams({ id: ids.join(",") });
  return `${ITUNES}/lookup?${params}`;
}
