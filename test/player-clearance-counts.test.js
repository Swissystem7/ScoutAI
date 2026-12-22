const assert = require('node:assert/strict');
const test = require('node:test');
const { playerClearanceCounts } = require('../src/lib/player-clearance-counts');

test('returns empty array for non‑array input', () => {
  assert.deepStrictEqual(playerClearanceCounts(null), []);
  assert.deepStrictEqual(playerClearanceCounts(undefined), []);
  assert.deepStrictEqual(playerClearanceCounts({}), []);
});

test('returns empty array for empty input', () => {
  assert.deepStrictEqual(playerClearanceCounts([]), []);
});

test('counts clearances per player, ignoring other types', () => {
  const events = [
    { playerId: 1, type: 'Clearance' },
    { playerId: 2, type: 'Shot' },
    { playerId: 1, type: 'Clearance' },
    { playerId: 3, type: 'Clearance' },
    { playerId: 2, type: 'Clearance' }
  ];
  const expected = [
    { playerId: 1, clearances: 2 },
    { playerId: 2, clearances: 1 },
    { playerId: 3, clearances: 1 }
  ];
  assert.deepStrictEqual(playerClearanceCounts(events), expected);
});

test('ignores events without playerId', () => {
  const events = [
    { type: 'Clearance' },
    { playerId: null, type: 'Clearance' },
    { playerId: undefined, type: 'Clearance' },
    { playerId: 5, type: 'Clearance' }
  ];
  const expected = [{ playerId: 5, clearances: 1 }];
  assert.deepStrictEqual(playerClearanceCounts(events), expected);
});

test('sorts by clearances descending then playerId ascending', () => {
  const events = [
    { playerId: 10, type: 'Clearance' },
    { playerId: 2, type: 'Clearance' },
    { playerId: 2, type: 'Clearance' },
    { playerId: 5, type: 'Clearance' },
    { playerId: 5, type: 'Clearance' },
    { playerId: 5, type: 'Clearance' }
  ];
  const expected = [
    { playerId: 5, clearances: 3 },
    { playerId: 2, clearances: 2 },
    { playerId: 10, clearances: 1 }
  ];
  assert.deepStrictEqual(playerClearanceCounts(events), expected);
});

test('does not mutate the input array', () => {
  const events = [
    { playerId: 1, type: 'Clearance' },
    { playerId: 2, type: 'Shot' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerClearanceCounts(events);
  assert.deepStrictEqual(events, copy);
});
