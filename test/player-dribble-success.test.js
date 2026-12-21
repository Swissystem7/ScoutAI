import test from "node:test";
import assert from "node:assert/strict";
import { playerDribbleSuccess } from "../src/lib/player-dribble-success.js";

test("basic calculation with multiple players", () => {
  const events = [
    { player: "Alice", type: "dribble", completed: true },
    { player: "Alice", type: "dribble", completed: false },
    { player: "Bob", type: "dribble", completed: true },
    { player: "Bob", type: "dribble", completed: true }
  ];
  const res = playerDribbleSuccess(events);
  assert.deepEqual(res, [
    { player: "Bob", attempted: 2, completed: 2, successRate: 1 },
    { player: "Alice", attempted: 2, completed: 1, successRate: 0.5 }
  ]);
});

test("type matching is case‑insensitive", () => {
  const events = [
    { player: "Cara", type: "Dribble", completed: true },
    { player: "Cara", type: "DRIBBLE", completed: false }
  ];
  const res = playerDribbleSuccess(events);
  assert.deepEqual(res, [
    { player: "Cara", attempted: 2, completed: 1, successRate: 0.5 }
  ]);
});

test("ignore events with non‑boolean completed", () => {
  const events = [
    { player: "Dan", type: "dribble", completed: "yes" },
    { player: "Dan", type: "dribble", completed: true }
  ];
  const res = playerDribbleSuccess(events);
  assert.deepEqual(res, [
    { player: "Dan", attempted: 1, completed: 1, successRate: 1 }
  ]);
});

test("ignore events with missing or empty player", () => {
  const events = [
    { player: "", type: "dribble", completed: true },
    { type: "dribble", completed: true },
    { player: "Eve", type: "dribble", completed: false }
  ];
  const res = playerDribbleSuccess(events);
  assert.deepEqual(res, [
    { player: "Eve", attempted: 1, completed: 0, successRate: 0 }
  ]);
});

test("ignore non‑dribble event types", () => {
  const events = [
    { player: "Frank", type: "pass", completed: true },
    { player: "Frank", type: "shot", completed: false }
  ];
  const res = playerDribbleSuccess(events);
  assert.deepEqual(res, []);
});

test("sorting ties by player name ascending", () => {
  const events = [
    { player: "Zoe", type: "dribble", completed: true },
    { player: "Zoe", type: "dribble", completed: false },
    { player: "Amy", type: "dribble", completed: true },
    { player: "Amy", type: "dribble", completed: false }
  ];
  const res = playerDribbleSuccess(events);
  assert.deepEqual(res, [
    { player: "Amy", attempted: 2, completed: 1, successRate: 0.5 },
    { player: "Zoe", attempted: 2, completed: 1, successRate: 0.5 }
  ]);
});

test("empty array returns empty result", () => {
  assert.deepEqual(playerDribbleSuccess([]), []);
});

test("non‑array input returns empty result", () => {
  assert.deepEqual(playerDribbleSuccess(null), []);
  assert.deepEqual(playerDribbleSuccess({}), []);
});

test("input array is not mutated", () => {
  const events = [
    { player: "Gina", type: "dribble", completed: true }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerDribbleSuccess(events);
  assert.deepEqual(events, copy);
});
