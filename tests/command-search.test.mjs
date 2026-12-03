import { test } from "node:test";
import assert from "node:assert/strict";

import { rankCommands } from "../lib/command/search.ts";

const commands = [
  { id: "about", label: "About", keywords: ["bio", "me"] },
  { id: "projects", label: "Projects", keywords: ["work"] },
  { id: "copy-email", label: "Copy email address", keywords: ["contact", "mail"] },
  { id: "theme", label: "Switch theme", keywords: ["dark", "light"] },
  { id: "pahina", label: "Pahina", keywords: ["library"] },
  { id: "coffee", label: "sudo make coffee", keywords: [], hidden: true },
];

const ids = (list) => list.map((command) => command.id);

test("an empty query lists every visible command in order", () => {
  assert.deepEqual(ids(rankCommands({ commands, query: "  " })), [
    "about",
    "projects",
    "copy-email",
    "theme",
    "pahina",
  ]);
});

test("label prefix matches rank above word and keyword matches", () => {
  assert.deepEqual(ids(rankCommands({ commands, query: "pa" })), ["pahina"]);
  assert.deepEqual(ids(rankCommands({ commands, query: "e" })).slice(0, 1), ["copy-email"]);
});

test("matching ignores case and finds keywords", () => {
  assert.deepEqual(ids(rankCommands({ commands, query: "DARK" })), ["theme"]);
  assert.deepEqual(ids(rankCommands({ commands, query: "library" })), ["pahina"]);
});

test("letters in order still match as a fuzzy fallback", () => {
  assert.deepEqual(ids(rankCommands({ commands, query: "cpyeml" })), ["copy-email"]);
});

test("hidden commands only appear for a deliberate prefix of their label", () => {
  assert.equal(ids(rankCommands({ commands, query: "sud" })).includes("coffee"), false);
  assert.deepEqual(ids(rankCommands({ commands, query: "sudo" })), ["coffee"]);
  assert.deepEqual(ids(rankCommands({ commands, query: "sudo make" })), ["coffee"]);
});

test("no match returns an empty list", () => {
  assert.deepEqual(rankCommands({ commands, query: "zzz" }), []);
});

test("fuzzy matches are dropped when a direct match exists", () => {
  const withLongLabel = [
    ...commands,
    { id: "dsa", label: "Legacy JavaScript Algorithms and Data Structures", keywords: [] },
  ];
  assert.deepEqual(ids(rankCommands({ commands: withLongLabel, query: "pah" })), ["pahina"]);
});
