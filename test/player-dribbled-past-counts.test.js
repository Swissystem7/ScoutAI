const assert = require('node:assert/strict');
const test = require('node:test');
const { playerDribbledPastCounts } = require('../src/lib/player-dribbled-past-counts');

test('basic counting for multiple players', () => {
  const events = [
    { player: 'Alice', type: 'dribbled-past' },
    { player: 'Bob', type: 'dribbled-past' },
    { player: 'Alice', type: 'dribbled-past' }
  ];
  const result = playerDribbledPastCounts(events);
  assert.deepStrictEqual(result, [
    { player: 'Alice', dribbledPast: 2 },
    { player: 'Bob', dribbledPast: 1 }
  ]);
});

test('type matching is case‑insensitive', () => {
  const events = [
    { player: 'Charlie', type: 'DrIbBlEd-PaSt' },
    { player: 'Charlie', type: 'DRIBBLED-PAST' }
  ];
  const result = playerDribbledPastCounts(events);
  assert.deepStrictEqual(result, [{ player: 'Charlie', dribbledPast: 2 }]);
});

test('non‑dribbled‑past types are ignored', () => {
  const events = [
    { player: 'Dana', type: 'shot' },
    { player: 'Dana', type: 'pass' }
  ];
  const result = playerDribbledPastCounts(events);
  assert.deepStrictEqual(result, []);
});

test('events missing a valid player are ignored', () => {
  const events = [
    { player: '', type: 'dribbled-past' },
    { type: 'dribbled-past' },
    { player: null, type: 'dribbled-past' }
  ];
  const result = playerDribbledPastCounts(events);
  assert.deepStrictEqual(result, []);
});

test('sorting: descending count then ascending player name', () => {
  const events = [
    { player: 'Eve', type: 'dribbled-past' },
    { player: 'Bob', type: 'dribbled-past' },
    { player: 'Eve', type: 'dribbled-past' },
    { player: 'Alice', type: 'dribbled-past' },
    { player: 'Bob', type: 'dribbled-past' }
  ];
  const result = playerDribbledPastCounts(events);
  assert.deepStrictEqual(result, [
    { player: 'Bob', dribbledPast: 2 },
    { player: 'Eve', dribbledPast: 2 },
    { player: 'Alice', dribbledPast: 1 }
  ]);
});

test('empty array returns empty result', () => {
  const result = playerDribbledPastCounts([]);
  assert.deepStrictEqual(result, []);
});

test('non‑array input returns empty result', () => {
  const result = playerDribbledPastCounts(null);
  assert.deepStrictEqual(result, []);
});

test('function does not mutate the input array', () => {
  const events = [
    { player: 'Frank', type: 'dribbled-past' },
    { player: 'Grace', type: 'dribbled-past' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerDribbledPastCounts(events);
  assert.deepStrictEqual(events, copy);
});
