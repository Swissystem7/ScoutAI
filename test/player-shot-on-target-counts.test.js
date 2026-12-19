const { test } = require('node:test');
const assert = require('node:assert/strict');

const { playerShotOnTargetCounts } = require('../src/lib/player-shot-on-target-counts');

test('counts shots on target per player', () => {
  const events = [
    { playerId: 1, type: 'Shot', onTarget: true },
    { playerId: 2, type: 'Shot', onTarget: true },
    { playerId: 1, type: 'Shot', onTarget: true }
  ];
  const expected = [
    { playerId: 1, shotsOnTarget: 2 },
    { playerId: 2, shotsOnTarget: 1 }
  ];
  assert.deepStrictEqual(playerShotOnTargetCounts(events), expected);
});

test('ignores off‑target shots', () => {
  const events = [
    { playerId: 1, type: 'Shot', onTarget: false },
    { playerId: 1, type: 'Shot', onTarget: true }
  ];
  const expected = [{ playerId: 1, shotsOnTarget: 1 }];
  assert.deepStrictEqual(playerShotOnTargetCounts(events), expected);
});

test('ignores non‑shot events', () => {
  const events = [
    { playerId: 1, type: 'Pass', onTarget: true },
    { playerId: 1, type: 'Shot', onTarget: true }
  ];
  const expected = [{ playerId: 1, shotsOnTarget: 1 }];
  assert.deepStrictEqual(playerShotOnTargetCounts(events), expected);
});

test('ignores events missing playerId', () => {
  const events = [
    { type: 'Shot', onTarget: true },
    { playerId: null, type: 'Shot', onTarget: true },
    { playerId: 2, type: 'Shot', onTarget: true }
  ];
  const expected = [{ playerId: 2, shotsOnTarget: 1 }];
  assert.deepStrictEqual(playerShotOnTargetCounts(events), expected);
});

test('sorts by count descending then playerId ascending', () => {
  const events = [
    { playerId: 5, type: 'Shot', onTarget: true },
    { playerId: 3, type: 'Shot', onTarget: true },
    { playerId: 5, type: 'Shot', onTarget: true },
    { playerId: 3, type: 'Shot', onTarget: true },
    { playerId: 2, type: 'Shot', onTarget: true }
  ];
  const expected = [
    { playerId: 3, shotsOnTarget: 2 },
    { playerId: 5, shotsOnTarget: 2 },
    { playerId: 2, shotsOnTarget: 1 }
  ];
  assert.deepStrictEqual(playerShotOnTargetCounts(events), expected);
});

test('returns empty array for empty input', () => {
  assert.deepStrictEqual(playerShotOnTargetCounts([]), []);
});

test('returns empty array for non‑array input', () => {
  assert.deepStrictEqual(playerShotOnTargetCounts(null), []);
  assert.deepStrictEqual(playerShotOnTargetCounts({}), []);
});

test('does not mutate the input array', () => {
  const events = [
    { playerId: 1, type: 'Shot', onTarget: true },
    { playerId: 2, type: 'Shot', onTarget: false }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerShotOnTargetCounts(events);
  assert.deepStrictEqual(events, copy);
});
