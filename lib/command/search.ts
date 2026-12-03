export type SearchableCommand = {
  id: string;
  label: string;
  keywords: readonly string[];
  hidden?: boolean;
};

const MIN_FUZZY_LENGTH = 3;
const MIN_HIDDEN_LENGTH = 4;

function isSubsequence({ needle, haystack }: { needle: string; haystack: string }): boolean {
  let index = 0;
  for (const char of haystack) {
    if (char === needle[index]) index += 1;
    if (index === needle.length) return true;
  }
  return false;
}

function score({ command, query }: { command: SearchableCommand; query: string }): number {
  const label = command.label.toLowerCase();

  if (command.hidden) {
    return query.length >= MIN_HIDDEN_LENGTH && label.startsWith(query) ? 3 : 0;
  }

  if (label.startsWith(query)) return 3;
  if (label.split(/\s+/).some((word) => word.startsWith(query))) return 2;
  if (label.includes(query)) return 1;
  if (command.keywords.some((keyword) => keyword.toLowerCase().includes(query))) return 1;
  if (query.length >= MIN_FUZZY_LENGTH && isSubsequence({ needle: query, haystack: label })) {
    return 0.5;
  }
  return 0;
}

export function rankCommands<T extends SearchableCommand>({
  commands,
  query,
}: {
  commands: readonly T[];
  query: string;
}): T[] {
  const normalized = query.trim().toLowerCase();
  if (normalized === "") return commands.filter((command) => !command.hidden);

  const matches = commands
    .map((command, index) => ({ command, index, score: score({ command, query: normalized }) }))
    .filter((entry) => entry.score > 0);
  const hasDirect = matches.some((entry) => entry.score >= 1);

  return matches
    .filter((entry) => !hasDirect || entry.score >= 1)
    .toSorted((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.command);
}
