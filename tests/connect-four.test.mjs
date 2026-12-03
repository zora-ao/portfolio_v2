import { test } from "node:test";
import assert from "node:assert/strict";

import {
  COLUMNS,
  ROWS,
  chooseMove,
  createBoard,
  dropDisc,
  evaluateColumns,
  legalColumns,
  outcome,
} from "../lib/game/connect-four.ts";

const play = (moves) =>
  moves.reduce((board, [column, who]) => {
    const next = dropDisc({ board, column, who });
    assert.ok(next, `column ${column} should accept a disc`);
    return next;
  }, createBoard());

const sortLine = (line) =>
  [...line].sort((a, b) => a[0] - b[0] || a[1] - b[1]);

const assertWin = (board, winner, line) => {
  const result = outcome(board);
  assert.equal(result.kind, "win");
  assert.equal(result.winner, winner);
  assert.deepEqual(sortLine(result.line), sortLine(line));
};

test("a new board is empty and still playing", () => {
  const board = createBoard();
  assert.equal(board.length, ROWS);
  assert.ok(board.every((row) => row.length === COLUMNS && row.every((cell) => cell === null)));
  assert.deepEqual(outcome(board), { kind: "playing" });
  assert.deepEqual(legalColumns(board), [0, 1, 2, 3, 4, 5, 6]);
});

test("dropDisc stacks from the bottom without mutating the board", () => {
  const empty = createBoard();
  const one = dropDisc({ board: empty, column: 2, who: "player" });
  const two = dropDisc({ board: one, column: 2, who: "bot" });
  assert.equal(empty[ROWS - 1][2], null);
  assert.equal(one[ROWS - 1][2], "player");
  assert.equal(one[ROWS - 2][2], null);
  assert.equal(two[ROWS - 1][2], "player");
  assert.equal(two[ROWS - 2][2], "bot");
});

test("dropDisc rejects a full column", () => {
  const moves = Array.from({ length: ROWS }, (_, i) => [0, i % 2 === 0 ? "player" : "bot"]);
  const board = play(moves);
  assert.equal(dropDisc({ board, column: 0, who: "player" }), null);
  assert.deepEqual(legalColumns(board), [1, 2, 3, 4, 5, 6]);
});

test("detects a horizontal win", () => {
  const board = play([
    [0, "player"], [0, "bot"],
    [1, "player"], [1, "bot"],
    [2, "player"], [2, "bot"],
    [3, "player"],
  ]);
  assertWin(board, "player", [[5, 0], [5, 1], [5, 2], [5, 3]]);
});

test("detects a vertical win", () => {
  const board = play([
    [4, "bot"], [0, "player"],
    [4, "bot"], [1, "player"],
    [4, "bot"], [0, "player"],
    [4, "bot"],
  ]);
  assertWin(board, "bot", [[5, 4], [4, 4], [3, 4], [2, 4]]);
});

test("detects a rising diagonal win", () => {
  const board = play([
    [0, "player"],
    [1, "bot"], [1, "player"],
    [2, "bot"], [2, "bot"], [2, "player"],
    [3, "bot"], [3, "bot"], [3, "bot"], [3, "player"],
  ]);
  assertWin(board, "player", [[5, 0], [4, 1], [3, 2], [2, 3]]);
});

test("detects a falling diagonal win", () => {
  const board = play([
    [6, "bot"],
    [5, "player"], [5, "bot"],
    [4, "player"], [4, "player"], [4, "bot"],
    [3, "player"], [3, "player"], [3, "player"], [3, "bot"],
  ]);
  assertWin(board, "bot", [[5, 6], [4, 5], [3, 4], [2, 3]]);
});

test("a full board with no four in a row is a draw", () => {
  const board = Array.from({ length: ROWS }, (_, row) =>
    Array.from({ length: COLUMNS }, (_, column) =>
      (Math.floor(column / 2) + row) % 2 === 0 ? "player" : "bot"
    )
  );
  assert.deepEqual(outcome(board), { kind: "draw" });
  assert.deepEqual(legalColumns(board), []);
});

test("evaluateColumns returns null for full columns", () => {
  const moves = Array.from({ length: ROWS }, (_, i) => [3, i % 2 === 0 ? "player" : "bot"]);
  const scores = evaluateColumns({ board: play(moves), depth: 2 });
  assert.equal(scores.length, COLUMNS);
  assert.equal(scores[3], null);
  assert.ok(scores.every((score, column) => column === 3 || typeof score === "number"));
});

const noRandom = () => 0.99;

test("bot takes an immediate win at every difficulty", () => {
  const board = play([
    [0, "bot"], [0, "player"],
    [1, "bot"], [1, "player"],
    [2, "bot"], [6, "player"],
  ]);
  for (const difficulty of ["easy", "normal", "hard"]) {
    const move = chooseMove({ board, difficulty, random: noRandom });
    assert.equal(move.column, 3, `${difficulty} should win in column 3`);
  }
});

test("bot blocks the player's immediate win on normal and hard", () => {
  const board = play([
    [6, "player"], [3, "bot"],
    [6, "player"], [4, "bot"],
    [6, "player"],
  ]);
  for (const difficulty of ["normal", "hard"]) {
    const move = chooseMove({ board, difficulty, random: () => 0.5 });
    assert.equal(move.column, 6, `${difficulty} should block column 6`);
  }
});

test("easy sometimes plays a random legal move", () => {
  const board = createBoard();
  const rolls = [0.1, 0.0];
  const move = chooseMove({ board, difficulty: "easy", random: () => rolls.shift() ?? 0.5 });
  assert.equal(move.column, 0);
});
