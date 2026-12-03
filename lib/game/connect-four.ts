export const ROWS = 6;
export const COLUMNS = 7;

export type Player = "player" | "bot";
export type Cell = Player | null;
export type Board = ReadonlyArray<ReadonlyArray<Cell>>;
export type Position = [row: number, column: number];

export type Outcome =
  | { kind: "playing" }
  | { kind: "win"; winner: Player; line: Position[] }
  | { kind: "draw" };

export type Difficulty = "easy" | "normal" | "hard";

export type Move = { column: number; scores: (number | null)[] };

export const DIFFICULTIES: readonly Difficulty[] = ["easy", "normal", "hard"];

const DEPTH: Record<Difficulty, number> = { easy: 2, normal: 4, hard: 6 };
const EASY_RANDOM_CHANCE = 0.3;
export const WIN_SCORE = 10000;
const CENTER_ORDER = [3, 2, 4, 1, 5, 0, 6];
const DIRECTIONS: Position[] = [
  [0, 1],
  [1, 0],
  [1, 1],
  [-1, 1],
];

function buildWindows(): Position[][] {
  const windows: Position[][] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let column = 0; column < COLUMNS; column++) {
      for (const [dr, dc] of DIRECTIONS) {
        const endRow = row + dr * 3;
        const endColumn = column + dc * 3;
        if (endRow < 0 || endRow >= ROWS || endColumn >= COLUMNS) continue;
        windows.push(
          Array.from({ length: 4 }, (_, i): Position => [row + dr * i, column + dc * i])
        );
      }
    }
  }
  return windows;
}

const WINDOWS = buildWindows();

export function createBoard(): Board {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLUMNS }, (): Cell => null));
}

export function legalColumns(board: Board): number[] {
  const columns: number[] = [];
  for (let column = 0; column < COLUMNS; column++) {
    if (board[0][column] === null) columns.push(column);
  }
  return columns;
}

export function landingRow({ board, column }: { board: Board; column: number }): number | null {
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][column] === null) return row;
  }
  return null;
}

export function dropDisc({
  board,
  column,
  who,
}: {
  board: Board;
  column: number;
  who: Player;
}): Board | null {
  if (column < 0 || column >= COLUMNS) return null;
  const target = landingRow({ board, column });
  if (target === null) return null;
  return board.map((cells, row) =>
    row === target ? cells.map((cell, c) => (c === column ? who : cell)) : cells
  );
}

export function outcome(board: Board): Outcome {
  for (const window of WINDOWS) {
    const [first, ...rest] = window;
    const owner = board[first[0]][first[1]];
    if (owner !== null && rest.every(([row, column]) => board[row][column] === owner)) {
      return { kind: "win", winner: owner, line: window };
    }
  }
  return legalColumns(board).length === 0 ? { kind: "draw" } : { kind: "playing" };
}

function scoreWindow(window: Position[], board: Board): number {
  let bot = 0;
  let player = 0;
  for (const [row, column] of window) {
    const cell = board[row][column];
    if (cell === "bot") bot++;
    else if (cell === "player") player++;
  }
  const empty = 4 - bot - player;
  if (bot === 3 && empty === 1) return 5;
  if (bot === 2 && empty === 2) return 2;
  if (player === 3 && empty === 1) return -4;
  if (player === 2 && empty === 2) return -1;
  return 0;
}

function heuristic(board: Board): number {
  let score = 0;
  for (const window of WINDOWS) score += scoreWindow(window, board);
  const center = Math.floor(COLUMNS / 2);
  for (let row = 0; row < ROWS; row++) {
    const cell = board[row][center];
    if (cell === "bot") score += 3;
    else if (cell === "player") score -= 3;
  }
  return score;
}

function orderedColumns(board: Board): number[] {
  return CENTER_ORDER.filter((column) => board[0][column] === null);
}

function minimax({
  board,
  depth,
  alpha,
  beta,
  turn,
}: {
  board: Board;
  depth: number;
  alpha: number;
  beta: number;
  turn: Player;
}): number {
  const result = outcome(board);
  switch (result.kind) {
    case "win":
      return result.winner === "bot" ? WIN_SCORE + depth : -(WIN_SCORE + depth);
    case "draw":
      return 0;
    case "playing":
      break;
    default: {
      const _exhaustive: never = result;
      return _exhaustive;
    }
  }
  if (depth === 0) return heuristic(board);

  const maximizing = turn === "bot";
  let best = maximizing ? -Infinity : Infinity;
  let low = alpha;
  let high = beta;
  for (const column of orderedColumns(board)) {
    const child = dropDisc({ board, column, who: turn });
    if (!child) continue;
    const score = minimax({
      board: child,
      depth: depth - 1,
      alpha: low,
      beta: high,
      turn: maximizing ? "player" : "bot",
    });
    if (maximizing) {
      best = Math.max(best, score);
      low = Math.max(low, best);
    } else {
      best = Math.min(best, score);
      high = Math.min(high, best);
    }
    if (low >= high) break;
  }
  return best;
}

export function evaluateColumns({
  board,
  depth,
}: {
  board: Board;
  depth: number;
}): (number | null)[] {
  return Array.from({ length: COLUMNS }, (_, column) => {
    const child = dropDisc({ board, column, who: "bot" });
    if (!child) return null;
    return minimax({
      board: child,
      depth: Math.max(0, depth - 1),
      alpha: -Infinity,
      beta: Infinity,
      turn: "player",
    });
  });
}

export function chooseMove({
  board,
  difficulty,
  random,
}: {
  board: Board;
  difficulty: Difficulty;
  random: () => number;
}): Move {
  const scores = evaluateColumns({ board, depth: DEPTH[difficulty] });
  const legal = orderedColumns(board);

  const canWinNow = scores.some((score) => score !== null && score >= WIN_SCORE);

  if (difficulty === "easy" && !canWinNow && legal.length > 0 && random() < EASY_RANDOM_CHANCE) {
    const sorted = [...legal].sort((a, b) => a - b);
    const pick = sorted[Math.min(sorted.length - 1, Math.floor(random() * sorted.length))];
    return { column: pick, scores };
  }

  let column = legal[0] ?? -1;
  let best = -Infinity;
  for (const candidate of legal) {
    const score = scores[candidate];
    if (score !== null && score > best) {
      best = score;
      column = candidate;
    }
  }
  return { column, scores };
}
