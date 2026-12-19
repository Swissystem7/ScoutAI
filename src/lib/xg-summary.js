/**
 * Pure module that summarises expected goals (xG) from StatsBomb shot events.
 *
 * Exported helpers:
 *  - xgByTeam(events):  Returns an object mapping team name → {shots, xg, goals}
 *  - xgDelta(events, team):  Goals minus xG for the given team (rounded to 3 decimals)
 *  - topShooters(events, limit):  Array of top shooters [{player, shots, xg}]
 *
 * The implementation follows the same malformed‑input policy as
 * `statsbomb-events.js`:
 *   • non‑array input → empty result
 *   • events missing required fields are skipped
 *   • missing / non‑finite / negative shot.statsbomb_xg counts as 0
 *   • missing outcome or non‑Goal outcome does not count as a goal
 *   • missing player name → not counted in topShooters
 */

/** Helper: safely extract a finite, non‑negative number; otherwise 0. */
function safeXg(event) {
  if (!event || typeof event !== 'object') return 0;
  const shot = event.shot;
  if (!shot || typeof shot.statsbomb_xg !== 'number' || !Number.isFinite(shot.statsbomb_xg))
    return 0;
  const val = shot.statsbomb_xg;
  return val > 0 ? val : 0;
}

/** Helper: determine if a shot resulted in a goal. */
function isGoal(event) {
  return (\n+    event &&\n+    typeof event === 'object' &&\n+    event.shot &&\n+    event.shot.outcome &&\n+    typeof event.shot.outcome.name === 'string' &&\n+    event.shot.outcome.name === 'Goal'\n+  );\n+}\n+\n+/** Helper: extract a valid team name; returns null if unavailable. */
function getTeamName(event) {\n+  return (\n+    event &&\n+    typeof event === 'object' &&\n+    event.team &&\n+    typeof event.team.name === 'string' &&\n+    event.team.name\n+  ) || null;\n+}\n+\n+/** Helper: extract a valid player name; returns null if unavailable. */
function getPlayerName(event) {\n+  return (\n+    event &&\n+    typeof event === 'object' &&\n+    event.player &&\n+    typeof event.player.name === 'string' &&\n+    event.player.name\n+  ) || null;\n+}\n+\n+/** Round a number to three decimal places (half‑away‑from‑zero). */
function round3(num) {\n+  return Math.round(num * 1e3) / 1e3;\n+}\n+\n+/**\n+ * Aggregate xG statistics per team.\n+ * @param {unknown} events\n+ * @returns {{[team:string]: {shots:number, xg:number, goals:number}}}\n+ */\n+function xgByTeam(events) {\n+  if (!Array.isArray(events)) return {};\n+  const result = {};\n+  for (const ev of events) {\n+    if (!ev || typeof ev !== 'object') continue;\n+    if (!ev.type || typeof ev.type.name !== 'string') continue;\n+    if (ev.type.name !== 'Shot') continue;\n+    const team = getTeamName(ev);\n+    if (!team) continue; // only consider events with a team name\n+    const xg = safeXg(ev);\n+    const goal = isGoal(ev) ? 1 : 0;\n+    if (!result[team]) result[team] = { shots: 0, xg: 0, goals: 0 };\n+    const agg = result[team];\n+    agg.shots += 1;\n+    agg.xg += xg;\n+    agg.goals += goal;\n+  }\n+  // round xg values\n+  for (const team of Object.keys(result)) {\n+    result[team].xg = round3(result[team].xg);\n+  }\n+  return result;\n+}\n+\n+/**\n+ * Compute the delta between goals and xG for a given team.\n+ * @param {unknown} events\n+ * @param {string} team\n+ * @returns {number} goals - xg, rounded to 3 decimals (0 for unknown team)\n+ */\n+function xgDelta(events, team) {\n+  if (typeof team !== 'string') return 0;\n+  const byTeam = xgByTeam(events);\n+  const stats = byTeam[team];\n+  if (!stats) return 0;\n+  const delta = stats.goals - stats.xg;\n+  return round3(delta);\n+}\n+\n+/**\n+ * List top shooters by xG.\n+ * @param {unknown} events\n+ * @param {number} [limit=3]\n+ * @returns {Array<{player:string, shots:number, xg:number}>}\n+ */\n+function topShooters(events, limit = 3) {\n+  const lim = Number.isInteger(limit) && limit > 0 ? limit : 3;\n+  if (!Array.isArray(events)) return [];\n+  const map = new Map(); // player name → {player, shots, xg}\n+  for (const ev of events) {\n+    if (!ev || typeof ev !== 'object') continue;\n+    if (!ev.type || typeof ev.type.name !== 'string') continue;\n+    if (ev.type.name !== 'Shot') continue;\n+    const player = getPlayerName(ev);\n+    if (!player) continue;\n+    const xg = safeXg(ev);\n+    if (!map.has(player)) map.set(player, { player, shots: 0, xg: 0 });\n+    const agg = map.get(player);\n+    agg.shots += 1;\n+    agg.xg += xg;\n+  }\n+  const arr = Array.from(map.values()).map(s => ({\n+    player: s.player,\n+    shots: s.shots,\n+    xg: round3(s.xg)\n+  }));\n+  arr.sort((a, b) => {\n+    if (b.xg !== a.xg) return b.xg - a.xg;\n+    return a.player.localeCompare(b.player);\n+  });\n+  return arr.slice(0, lim);\n+}\n+\n+module.exports = { xgByTeam, xgDelta, topShooters };\n+\n*** End of File ***\n--- /dev/null
++ test/xg-summary.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { xgByTeam, xgDelta, topShooters } = require('../src/lib/xg-summary');

// Helper to build a minimal shot event
function shotEvent({ team, player, xg, outcome }) {
  return {
    type: { name: 'Shot' },
    team: { name: team },
    player: { name: player },
    shot: {
      statsbomb_xg: xg,
      outcome: outcome ? { name: outcome } : undefined
    }
  };
}

test('xgByTeam aggregates correctly for two teams', t => {
  const events = [
    shotEvent({ team: 'A', player: 'P1', xg: 0.5, outcome: 'Goal' }),
    shotEvent({ team: 'A', player: 'P2', xg: 0.3 }),
    shotEvent({ team: 'B', player: 'P3', xg: 0.2 })
  ];
  const result = xgByTeam(events);
  assert.deepStrictEqual(result, {
    A: { shots: 2, xg: 0.8, goals: 1 },
    B: { shots: 1, xg: 0.2, goals: 0 }
  });
});

test('non‑shot events are ignored', t => {
  const events = [
    { type: { name: 'Pass' }, team: { name: 'A' } },
    shotEvent({ team: 'A', player: 'P1', xg: 0.4 })
  ];
  const result = xgByTeam(events);
  assert.deepStrictEqual(result, { A: { shots: 1, xg: 0.4, goals: 0 } });
});

test('missing or non‑finite xG counts as 0 but still counts as a shot', t => {
  const events = [
    shotEvent({ team: 'A', player: 'P1', xg: undefined }),
    shotEvent({ team: 'A', player: 'P2', xg: NaN }),
    shotEvent({ team: 'A', player: 'P3', xg: -0.2 })
  ];
  const result = xgByTeam(events);
  assert.deepStrictEqual(result, { A: { shots: 3, xg: 0, goals: 0 } });
});

test('goal counting works', t => {
  const events = [
    shotEvent({ team: 'A', player: 'P1', xg: 0.1, outcome: 'Goal' }),
    shotEvent({ team: 'A', player: 'P2', xg: 0.2, outcome: 'Saved' })
  ];
  const result = xgByTeam(events);
  assert.deepStrictEqual(result, { A: { shots: 2, xg: 0.3, goals: 1 } });
});

test('xG rounding to three decimals', t => {
  const events = [
    shotEvent({ team: 'A', player: 'P1', xg: 0.12345 }),
    shotEvent({ team: 'A', player: 'P2', xg: 0.23456 })
  ];
  const result = xgByTeam(events);
  assert.deepStrictEqual(result, { A: { shots: 2, xg: 0.358, goals: 0 } });
});

test('xgDelta positive and negative values', t => {
  const events = [
    shotEvent({ team: 'A', player: 'P1', xg: 0.2, outcome: 'Goal' }), // delta +0.8
    shotEvent({ team: 'B', player: 'P2', xg: 0.9 }) // delta -0.9
  ];
  assert.strictEqual(xgDelta(events, 'A'), 0.8);
  assert.strictEqual(xgDelta(events, 'B'), -0.9);
});

test('xgDelta unknown team returns 0', t => {
  const events = [shotEvent({ team: 'A', player: 'P1', xg: 0.5 })];
  assert.strictEqual(xgDelta(events, 'C'), 0);
});

test('topShooters ordering, limit and fallback', t => {
  const events = [
    shotEvent({ team: 'A', player: 'Alice', xg: 0.4 }),
    shotEvent({ team: 'A', player: 'Bob', xg: 0.6 }),
    shotEvent({ team: 'A', player: 'Charlie', xg: 0.2 }),
    shotEvent({ team: 'A', player: 'Bob', xg: 0.1 }) // Bob total 0.7
  ];
  const top = topShooters(events, 2);
  assert.deepStrictEqual(top, [
    { player: 'Bob', shots: 2, xg: 0.7 },
    { player: 'Alice', shots: 1, xg: 0.4 }
  ]);
  // invalid limit falls back to default 3
  const topDefault = topShooters(events, -5);
  assert.strictEqual(topDefault.length, 3);
});

test('malformed and non‑array inputs produce empty results', t => {
  assert.deepStrictEqual(xgByTeam(null), {});
  assert.strictEqual(xgDelta(undefined, 'A'), 0);
  assert.deepStrictEqual(topShooters('not an array'), []);
});
