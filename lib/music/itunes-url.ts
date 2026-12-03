const ITUNES = "https://itunes.apple.com";

export function searchUrl(term: string): string {
  const params = new URLSearchParams({
    term,
    entity: "song",
    limit: "8",
    explicit: "No",
  });
  return `${ITUNES}/search?${params}`;
}

export function lookupUrl(ids: readonly number[]): string {
  const params = new URLSearchParams({ id: ids.join(",") });
  return `${ITUNES}/lookup?${params}`;
}
