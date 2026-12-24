/**
 * Pure module that summarises discipline (fouls and cards) per player from
 * StatsBomb‑style events.
 *
 * Exported helpers:
 *   - disciplineCounts(events)
 *   - foulsPer90(fouls, minutes)
 *   - riskyPlayers(counts, maxFouls)
 *
 * The implementation follows the same malformed‑input policy as
 * `src/lib/statsbomb-events.js`: non‑array input returns an empty result,
 * malformed events are ignored, and missing player names are skipped.
 */

/** Helper – safely retrieve a string property */
function getString(value) {
  return typeof value === 'string' && value ? value : null;
}

/** Helper – safely retrieve a finite number */
function getFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** Count fouls and cards per player.
 *
 *  - “Foul Committed” events increase the foul count.
 *  - Cards are identified either on a “Bad Behaviour” event (`event.card.name`)
 *    or on a “Foul Committed” event (`event.foul_committed.card.name`).
 *  - Card names:
 *      * “Yellow Card”   → yellow +1
 *      * “Red Card”      → red +1
 *      * “Second Yellow” → yellow +1 and red +1
 *
 * @param {unknown} events
 * @returns {Object<string, {fouls:number, yellow:number, red:number}>}
 */
function disciplineCounts(events) {
  if (!Array.isArray(events)) return {};

  const result = {};

  for (const ev of events) {
    // Basic shape validation
    if (typeof ev !== 'object' || ev === null) continue;
    const typeName = getString(ev.type?.name);
    const playerName = getString(ev.player?.name);
    if (!typeName || !playerName) continue; // skip malformed / missing player

    // Ensure a bucket exists for this player
    if (!result[playerName]) {
      result[playerName] = { fouls: 0, yellow: 0, red: 0 };
    }
    const bucket = result[playerName];

    // ---------------------------------------------------------------------\n+    // Fouls\n+    // ---------------------------------------------------------------------\n+    if (typeName === 'Foul Committed') {
      bucket.fouls += 1;
    }\n+\n+    // ---------------------------------------------------------------------\n+    // Cards – can appear on Bad Behaviour or on a Foul Committed event\n+    // ---------------------------------------------------------------------\n+    let cardName = null;\n+    if (typeName === 'Bad Behaviour') {\n+      cardName = getString(ev.card?.name);\n+    } else if (typeName === 'Foul Committed') {\n+      cardName = getString(ev.foul_committed?.card?.name);\n+    }\n+    if (cardName) {\n+      if (cardName === 'Yellow Card') {\n+        bucket.yellow += 1;\n+      } else if (cardName === 'Red Card') {\n+        bucket.red += 1;\n+      } else if (cardName === 'Second Yellow') {\n+        bucket.yellow += 1;\n+        bucket.red += 1;\n+      }\n+    }\n+  }\n+\n+  return result;\n+}\n+\n+/** Convert fouls to a per‑90‑minutes rate.\n+ *  Returns null when `minutes` is not a positive finite number or when the\n+ *  inputs are otherwise invalid.\n+ */\n+function foulsPer90(fouls, minutes) {\n+  const f = getFiniteNumber(fouls);\n+  const m = getFiniteNumber(minutes);\n+  if (f === null || m === null || m <= 0) return null;\n+  const rate = (f / m) * 90;\n+  return Math.round(rate * 100) / 100;\n+}\n+\n+/** Return an alphabetically sorted array of player names that are considered\n+ *  “risky”. A player is risky when they have at least `maxFouls` fouls (default\n+ *  3) **or** they have received a red card.\n+ */\n+function riskyPlayers(counts, maxFouls = 3) {\n+  const max = getFiniteNumber(maxFouls) && maxFouls > 0 ? maxFouls : 3;\n+  if (typeof counts !== 'object' || counts === null) return [];\n+  const risky = [];\n+  for (const [player, stats] of Object.entries(counts)) {\n+    if (!stats) continue;\n+    const fouls = getFiniteNumber(stats.fouls) || 0;\n+    const red = getFiniteNumber(stats.red) || 0;\n+    if (fouls >= max || red > 0) {\n+      risky.push(player);\n+    }\n+  }\n+  return risky.sort();\n+}\n+\n+module.exports = {\n+  disciplineCounts,\n+  foulsPer90,\n+  riskyPlayers\n+};\n+\n*** End of File ***\n--- /dev/null
++ test/discipline-rate.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { disciplineCounts, foulsPer90, riskyPlayers } from '../src/lib/discipline-rate.js';

test('disciplineCounts – basic foul counting', () => {
  const events = [
    { type: { name: 'Foul Committed' }, player: { name: 'Alice' } },
    { type: { name: 'Foul Committed' }, player: { name: 'Alice' } },
    { type: { name: 'Foul Committed' }, player: { name: 'Bob' } }
  ];
  const res = disciplineCounts(events);
  assert.deepStrictEqual(res, {
    Alice: { fouls: 2, yellow: 0, red: 0 },
    Bob: { fouls: 1, yellow: 0, red: 0 }
  });
});

test('disciplineCounts – card handling (yellow, red, second yellow)', () => {
  const events = [
    { type: { name: 'Bad Behaviour' }, player: { name: 'Charlie' }, card: { name: 'Yellow Card' } },
    { type: { name: 'Bad Behaviour' }, player: { name: 'Charlie' }, card: { name: 'Red Card' } },
    { type: { name: 'Bad Behaviour' }, player: { name: 'Dana' }, card: { name: 'Second Yellow' } }
  ];
  const res = disciplineCounts(events);
  assert.deepStrictEqual(res, {
    Charlie: { fouls: 0, yellow: 1, red: 1 },
    Dana: { fouls: 0, yellow: 1, red: 1 }
  });
});

test('disciplineCounts – foul with card', () => {
  const events = [
    { type: { name: 'Foul Committed' }, player: { name: 'Eve' }, foul_committed: { card: { name: 'Yellow Card' } } }
  ];
  const res = disciplineCounts(events);
  assert.deepStrictEqual(res, {
    Eve: { fouls: 1, yellow: 1, red: 0 }
  });
});

test('disciplineCounts – skips events without player name', () => {
  const events = [
    { type: { name: 'Foul Committed' }, player: {} },
    { type: { name: 'Bad Behaviour' }, player: { name: '' }, card: { name: 'Red Card' } }
  ];
  const res = disciplineCounts(events);
  assert.deepStrictEqual(res, {});
});

test('disciplineCounts – malformed events are ignored', () => {
  const events = [
    null,
    42,
    { foo: 'bar' },
    { type: { name: null }, player: { name: 'Frank' } }
  ];
  const res = disciplineCounts(events);
  assert.deepStrictEqual(res, {});
});

test('disciplineCounts – non‑array input returns empty object', () => {
  assert.deepStrictEqual(disciplineCounts(undefined), {});
});

test('foulsPer90 – correct calculation and rounding', () => {
  assert.strictEqual(foulsPer90(5, 45), 10); // (5/45)*90 = 10
  assert.strictEqual(foulsPer90(7, 80), 7.88); // 7/80*90 = 7.875 → 7.88
});

test('foulsPer90 – invalid inputs return null', () => {
  assert.strictEqual(foulsPer90(5, 0), null);\n+  assert.strictEqual(foulsPer90('a', 90), null);\n+  assert.strictEqual(foulsPer90(5, null), null);\n+});

test('riskyPlayers – default threshold and red‑card override', () => {
  const counts = {\n+    Gigi: { fouls: 3, yellow: 0, red: 0 },\n+    Hugo: { fouls: 2, yellow: 0, red: 1 },\n+    Ida: { fouls: 1, yellow: 0, red: 0 }\n+  };\n+  const res = riskyPlayers(counts);\n+  assert.deepStrictEqual(res, ['Gigi', 'Hugo']);\n+});

