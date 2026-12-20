const assert = require('node:assert/strict');
const test = require('node:test');
const { playerPassCounts } = require('../src/lib/player-pass-counts');

test('basic counting of passes per player', () => {
  const events = [
    { playerId: 1, type: 'Pass' },
    { playerId: 2, type: 'Pass' },
    { playerId: 1, type: 'Pass' },
    { playerId: 3, type: 'Shot' } // should be ignored
  ];
  const result = playerPassCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 1, passes: 2 },
    { playerId: 2, passes: 1 }
  ]);
});

test('ignores events that are not passes', () => {
  const events = [
    { playerId: 1, type: 'Shot' },
    { playerId: 2, type: 'Carry' }
  ];
  assert.deepStrictEqual(playerPassCounts(events), []);
});

test('ignores events missing playerId', () => {
  const events = [
    { type: 'Pass' },
    { playerId: null, type: 'Pass' },
    { playerId: undefined, type: 'Pass' }
  ];
  assert.deepStrictEqual(playerPassCounts(events), []);
});

test('ordering: ties sorted by playerId ascending', () => {
  const events = [
    { playerId: 5, type: 'Pass' },
    { playerId: 3, type: 'Pass' },
    { playerId: 5, type: 'Pass' },
    { playerId: 3, type: 'Pass' }
  ];
  const result = playerPassCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 3, passes: 2 },
    { playerId: 5, passes: 2 }
  ]);
});

test('single player', () => {
  const events = [{ playerId: 'A', type: 'Pass' }];
  assert.deepStrictEqual(playerPassCounts(events), [{ playerId: 'A', passes: 1 }]);
});

test('empty input array returns empty array', () => {
  assert.deepStrictEqual(playerPassCounts([]), []);
});

test('non‑array input returns empty array', () => {
  assert.deepStrictEqual(playerPassCounts(null), []);
  assert.deepStrictEqual(playerPassCounts(undefined), []);
  assert.deepStrictEqual(playerPassCounts({}), []);
});

test('input array is not mutated', () => {
  const events = [{ playerId: 1, type: 'Pass' }, { playerId: 2, type: 'Pass' }];
  const copy = JSON.parse(JSON.stringify(events));
  playerPassCounts(events);
  assert.deepStrictEqual(events, copy);
});
