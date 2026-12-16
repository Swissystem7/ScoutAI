/**
 * Compute pass completion statistics per player from StatsBomb events.
 *
 * Input: an array of event objects (see src/lib/statsbomb-events.js for format).
 *
 * Exported helpers:
 *   - passAccuracy(events):
 *       Returns an object mapping player name → {
 *         attempted: number,
 *         completed: number,
 *         accuracy: number   // rounded to 3 decimal places
 *       }
 *   - topPassers(events, minAttempts = 10):
 *       Returns an array of { player, attempted, accuracy } for players with at
 *       least `minAttempts` attempts, sorted by accuracy (desc), then attempted
 *       (desc), then player name (asc).
 *
 * Malformed entries are ignored, mirroring the policy of statsbomb-events.js.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/** Helper to safely extract the type name of an event. */
function typeName(event) {
  return isObject(event.type) && typeof event.type.name === 'string' ? event.type.name : null;
}

/** Helper to safely extract a player name; returns null if unavailable. */
function playerName(event) {
  return isObject(event.player) && typeof event.player.name === 'string' && event.player.name
    ? event.player.name
    : null;
}

/** Round a number to three decimal places (half‑up). */
function round3(num) {
  return Math.round(num * 1e3) / 1e3;
}

/** Compute pass accuracy per player. */
function passAccuracy(events) {
  if (!Array.isArray(events)) return {};

  const stats = Object.create(null); // playerName → { attempted, completed }

  for (const ev of events) {
    if (!isObject(ev) || typeName(ev) !== 'Pass') continue;

    const pName = playerName(ev);
    if (pName === null) continue; // skip events without a player name

    if (!stats[pName]) {
      stats[pName] = { attempted: 0, completed: 0 };
    }

    const playerStat = stats[pName];
    playerStat.attempted += 1;\n+    // A pass is considered completed when there is no outcome object.\n+    const hasOutcome = isObject(ev.pass) && ev.pass.outcome !== undefined && ev.pass.outcome !== null;\n+    if (!hasOutcome) {\n+      playerStat.completed += 1;\n+    }\n+  }\n+\n+  // Add accuracy field, rounded to 3 decimals.\n+  for (const name of Object.keys(stats)) {\n+    const s = stats[name];\n+    s.accuracy = s.attempted ? round3(s.completed / s.attempted) : 0;\n+  }\n+\n+  return stats;\n+}\n+\n+/** Return top passers sorted by accuracy, attempts and name. */
function topPassers(events, minAttempts) {
  const DEFAULT_MIN = 10;\n+  const min = typeof minAttempts === 'number' && Number.isFinite(minAttempts) && minAttempts > 0\n+    ? Math.floor(minAttempts)\n+    : DEFAULT_MIN;\n+\n+  const perPlayer = passAccuracy(events);\n+  const result = [];\n+  for (const [player, data] of Object.entries(perPlayer)) {\n+    if (data.attempted >= min) {\n+      result.push({ player, attempted: data.attempted, accuracy: data.accuracy });\n+    }\n+  }\n+\n+  result.sort((a, b) => {\n+    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;\n+    if (b.attempted !== a.attempted) return b.attempted - a.attempted;\n+    return a.player.localeCompare(b.player);\n+  });\n+\n+  return result;\n+}\n+\n+module.exports = { passAccuracy, topPassers };\n--- /dev/null
++ test/pass-accuracy.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { passAccuracy, topPassers } = require('../src/lib/pass-accuracy');

test('passAccuracy counts completed and failed passes', () => {
  const events = [
    { type: { name: 'Pass' }, player: { name: 'Alice' }, pass: {} }, // completed
    { type: { name: 'Pass' }, player: { name: 'Alice' }, pass: { outcome: { name: 'Incomplete' } } } // failed
  ];
  const res = passAccuracy(events);
  assert.deepStrictEqual(res, {
    Alice: { attempted: 2, completed: 1, accuracy: 0.5 }
  });
});

test('non‑Pass events are ignored', () => {
  const events = [
    { type: { name: 'Shot' }, player: { name: 'Bob' } },
    { type: { name: 'Pass' }, player: { name: 'Bob' }, pass: {} }
  ];
  const res = passAccuracy(events);
  assert.deepStrictEqual(res, {
    Bob: { attempted: 1, completed: 1, accuracy: 1 }
  });
});

test('events without player name are skipped', () => {
  const events = [
    { type: { name: 'Pass' }, player: { id: 1 } }, // no name
    { type: { name: 'Pass' }, player: { name: 'Carol' }, pass: {} }
  ];
  const res = passAccuracy(events);
  assert.deepStrictEqual(res, {
    Carol: { attempted: 1, completed: 1, accuracy: 1 }
  });
});

test('accuracy is rounded to three decimals', () => {
  const events = [
    { type: { name: 'Pass' }, player: { name: 'Dave' }, pass: {} },
    { type: { name: 'Pass' }, player: { name: 'Dave' }, pass: {} },
    { type: { name: 'Pass' }, player: { name: 'Dave' }, pass: { outcome: { name: 'Incomplete' } } }
  ];
  const res = passAccuracy(events);
  // 2/3 = 0.666666… → 0.667
  assert.strictEqual(res.Dave.accuracy, 0.667);
});

test('multiple players are handled correctly', () => {
  const events = [
    { type: { name: 'Pass' }, player: { name: 'Eve' }, pass: {} },
    { type: { name: 'Pass' }, player: { name: 'Frank' }, pass: { outcome: { name: 'Incomplete' } } },
    { type: { name: 'Pass' }, player: { name: 'Eve' }, pass: {} }
  ];
  const res = passAccuracy(events);
  assert.deepStrictEqual(res, {
    Eve: { attempted: 2, completed: 2, accuracy: 1 },
    Frank: { attempted: 1, completed: 0, accuracy: 0 }
  });
});

test('topPassers respects minAttempts and defaults on invalid input', () => {
