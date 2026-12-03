"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { z } from "zod";

import {
  COLUMNS,
  DIFFICULTIES,
  ROWS,
  WIN_SCORE,
  chooseMove,
  createBoard,
  dropDisc,
  legalColumns,
  outcome,
  type Board,
  type Difficulty,
  type Outcome,
  type Player,
} from "@/lib/game/connect-four";
import { cn } from "@/lib/utils";

function scoreLabel(score: number | null | undefined): string {
  if (score === null || score === undefined) return "–";
  if (score >= WIN_SCORE) return "Win";
  if (score <= -WIN_SCORE) return "Lose";
  return String(score);
}

const STORAGE_KEY = "connect-four-record";
const BOT_DELAY_MS = 500;

const tallySchema = z.object({
  wins: z.number().int().nonnegative(),
  losses: z.number().int().nonnegative(),
  draws: z.number().int().nonnegative(),
});

type Tally = z.infer<typeof tallySchema>;

const EMPTY_TALLY: Tally = { wins: 0, losses: 0, draws: 0 };

function readTally(): Tally {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_TALLY;
    const parsed = tallySchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : EMPTY_TALLY;
  } catch {
    return EMPTY_TALLY;
  }
}

function writeTally(tally: Tally): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tally));
  } catch {}
}

function addResult({ tally, result }: { tally: Tally; result: Outcome }): Tally {
  switch (result.kind) {
    case "playing":
      return tally;
    case "draw":
      return { ...tally, draws: tally.draws + 1 };
    case "win":
      return result.winner === "player"
        ? { ...tally, wins: tally.wins + 1 }
        : { ...tally, losses: tally.losses + 1 };
    default: {
      const _exhaustive: never = result;
      return _exhaustive;
    }
  }
}

function statusText({ result, turn }: { result: Outcome; turn: Player }): string {
  switch (result.kind) {
    case "playing":
      return turn === "player" ? "Your turn" : "Bot is thinking";
    case "draw":
      return "Draw";
    case "win":
      return result.winner === "player" ? "You win" : "Bot wins";
    default: {
      const _exhaustive: never = result;
      return _exhaustive;
    }
  }
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy",
  normal: "Normal",
  hard: "Hard",
};

function starterFor(round: number): Player {
  return round % 2 === 0 ? "player" : "bot";
}

export default function ConnectFour() {
  const reduceMotion = useReducedMotion();
  const [board, setBoard] = useState<Board>(createBoard);
  const [round, setRound] = useState(0);
  const [turn, setTurn] = useState<Player>("player");
  const [difficulty, setDifficulty] = useState<Difficulty>("normal");
  const [showThinking, setShowThinking] = useState(false);
  const [scores, setScores] = useState<(number | null)[] | null>(null);
  const [tally, setTally] = useState<Tally>(readTally);
  const [cursor, setCursor] = useState(3);
  const columnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const result = outcome(board);
  const playing = result.kind === "playing";
  const playerCanMove = playing && turn === "player";
  const winning = new Set(
    result.kind === "win" ? result.line.map(([row, column]) => `${row}-${column}`) : []
  );

  const place = ({ from, column, who }: { from: Board; column: number; who: Player }) => {
    const next = dropDisc({ board: from, column, who });
    if (!next) return;
    setBoard(next);
    const nextResult = outcome(next);
    if (nextResult.kind === "playing") {
      setTurn(who === "player" ? "bot" : "player");
      return;
    }
    const updated = addResult({ tally, result: nextResult });
    setTally(updated);
    writeTally(updated);
  };

  const startRound = (nextRound: number) => {
    setRound(nextRound);
    setBoard(createBoard());
    setTurn(starterFor(nextRound));
    setScores(null);
  };

  const playerDrop = (column: number) => {
    if (!playerCanMove || !legalColumns(board).includes(column)) return;
    setCursor(column);
    place({ from: board, column, who: "player" });
  };

  const botMove = useEffectEvent(() => {
    const move = chooseMove({ board, difficulty, random: Math.random });
    setScores(move.scores);
    place({ from: board, column: move.column, who: "bot" });
  });

  const botTurn = turn === "bot" && playing;

  useEffect(() => {
    if (!botTurn) return;
    const timer = window.setTimeout(botMove, BOT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [botTurn, board]);

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const step = event.key === "ArrowLeft" ? -1 : 1;
      const next = (cursor + step + COLUMNS) % COLUMNS;
      setCursor(next);
      columnRefs.current[next]?.focus();
      return;
    }
    const digit = Number(event.key);
    if (Number.isInteger(digit) && digit >= 1 && digit <= COLUMNS) {
      event.preventDefault();
      playerDrop(digit - 1);
      columnRefs.current[digit - 1]?.focus();
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const status = statusText({ result, turn });

  return (
    <div className="mx-auto w-full max-w-110">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Difficulty" className="flex rounded-full border border-border p-0.5">
          {DIFFICULTIES.map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={difficulty === level}
              onClick={() => {
                if (level === difficulty) return;
                setDifficulty(level);
                startRound(round + 1);
              }}
              className={cn(
                "rounded-full px-3 py-1 text-xs transition-colors",
                difficulty === level
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {DIFFICULTY_LABELS[level]}
            </button>
          ))}
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={showThinking}
          onClick={() => setShowThinking((value) => !value)}
          className="flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <span
            aria-hidden
            className={cn(
              "relative h-4 w-7 rounded-full border border-border transition-colors",
              showThinking && "border-foreground bg-foreground"
            )}
          >
            <span
              className={cn(
                "absolute top-1/2 left-0.5 h-2.5 w-2.5 -translate-y-1/2 rounded-full transition-transform motion-reduce:transition-none",
                showThinking ? "translate-x-3 bg-background" : "bg-muted-foreground"
              )}
            />
          </span>
          Show bot thinking
        </button>
      </div>

      {showThinking && (
        <div
          aria-label="Bot score per column"
          className="mb-1 grid grid-cols-7 gap-1 px-2 text-center text-[0.6875rem] leading-4 text-muted-foreground tabular-nums sm:gap-1.5 sm:px-3"
        >
          {Array.from({ length: COLUMNS }, (_, column) => {
            const score = scores?.[column];
            return (
              <span key={column} className="truncate">
                {scores ? scoreLabel(score) : ""}
              </span>
            );
          })}
        </div>
      )}

      <div
        role="group"
        aria-label="Connect Four board"
        className="grid grid-cols-7 gap-1 overflow-hidden rounded-2xl border border-border p-2 sm:gap-1.5 sm:p-3"
      >
        {Array.from({ length: COLUMNS }, (_, column) => {
          const full = board[0][column] !== null;
          return (
            <button
              key={column}
              ref={(node) => {
                columnRefs.current[column] = node;
              }}
              type="button"
              tabIndex={column === cursor ? 0 : -1}
              aria-label={`Drop in column ${column + 1}`}
              aria-disabled={!playerCanMove || full}
              onFocus={() => setCursor(column)}
              onClick={() => playerDrop(column)}
              className={cn(
                "flex flex-col gap-1 rounded-xl p-0.5 outline-none transition-colors sm:gap-1.5",
                playerCanMove && !full && "hover:bg-muted/60 focus-visible:bg-muted",
                "focus-visible:ring-1 focus-visible:ring-border",
                (!playerCanMove || full) && "cursor-default"
              )}
            >
              {Array.from({ length: ROWS }, (_, row) => {
                const cell = board[row][column];
                const isWinning = winning.has(`${row}-${column}`);
                return (
                  <span
                    key={row}
                    className="relative block aspect-square w-full rounded-full border border-border"
                  >
                    {cell && (
                      <motion.span
                        key={`${round}-${row}-${column}`}
                        initial={reduceMotion ? false : { y: `-${(row + 1) * 120}%` }}
                        animate={{
                          y: 0,
                          opacity: !playing && !isWinning ? 0.35 : 1,
                          scale: isWinning && !reduceMotion ? [1, 1.12, 1] : 1,
                        }}
                        transition={{
                          y: { type: "spring", stiffness: 420, damping: 32 },
                          opacity: { duration: 0.3 },
                          scale: isWinning
                            ? { duration: 1.2, repeat: Infinity, ease: "easeInOut" }
                            : { duration: 0.2 },
                        }}
                        className={cn(
                          "absolute -inset-px rounded-full",
                          cell === "player" ? "bg-foreground" : "border-2 border-foreground",
                          isWinning && "ring-2 ring-foreground ring-offset-2 ring-offset-background"
                        )}
                      />
                    )}
                  </span>
                );
              })}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p aria-live="polite" className="font-medium text-foreground">
          {status}
        </p>
        {!playing && (
          <button
            type="button"
            onClick={() => startRound(round + 1)}
            className="rounded-full bg-foreground px-3 py-1 text-xs text-background transition-opacity hover:opacity-80"
          >
            Play again
          </button>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground tabular-nums">
        <span>Wins {tally.wins}</span>
        <span>Losses {tally.losses}</span>
        <span>Draws {tally.draws}</span>
        <span className="ml-auto flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-foreground" />
            You
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="h-2.5 w-2.5 rounded-full border-2 border-foreground" />
            Bot
          </span>
        </span>
      </div>
    </div>
  );
}
