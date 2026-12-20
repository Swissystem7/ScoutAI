const { test } = require('node:test');
const assert = require('node:assert/strict');
const { playerTackleCounts } = require('../src/lib/player-tackle-counts');

// 1. Basic counting with multiple players and ties
test('counts tackles per player with ties', () => {
  const events = [
    { playerId: 1, type: 'Tackle' },
    { playerId: 2, type: 'Tackle' },
    { playerId: 1, type: 'Tackle' },
    { playerId: 2, type: 'Tackle' },
    { playerId: 3, type: 'Pass' }
  ];
  const result = playerTackleCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 1, tackles: 2 },
    { playerId: 2, tackles: 2 }
  ]);
});

// 2. Non‑tackle events are ignored
test('ignores non‑tackle events', () => {
  const events = [
    { playerId: 1, type: 'Shot' },
    { playerId: 2, type: 'Pass' }
  ];
  const result = playerTackleCounts(events);
  assert.deepStrictEqual(result, []);
});

// 3. Events missing playerId are ignored
test('ignores events without playerId', () => {
  const events = [
    { type: 'Tackle' },
    { playerId: null, type: 'Tackle' },
    { playerId: undefined, type: 'Tackle' }
  ];
  const result = playerTackleCounts(events);
  assert.deepStrictEqual(result, []);
});

// 4. Ordering: descending tackles, then ascending playerId
test('orders by tackles descending then playerId ascending', () => {
  const events = [
    { playerId: 5, type: 'Tackle' },
    { playerId: 2, type: 'Tackle' },
    { playerId: 5, type: 'Tackle' },
    { playerId: 3, type: 'Tackle' },
    { playerId: 2, type: 'Tackle' },
    { playerId: 3, type: 'Tackle' }
  ];
  const result = playerTackleCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 2, tackles: 2 },
    { playerId: 3, tackles: 2 },
    { playerId: 5, tackles: 2 }
  ]);
});

// 5. Single player
test('single player with multiple tackles', () => {
  const events = [
    { playerId: 42, type: 'Tackle' },
    { playerId: 42, type: 'Tackle' },
    { playerId: 42, type: 'Tackle' }
  ];
  const result = playerTackleCounts(events);
  assert.deepStrictEqual(result, [{ playerId: 42, tackles: 3 }]);
});

// 6. Empty input array
test('empty input returns empty array', () => {
  const result = playerTackleCounts([]);
  assert.deepStrictEqual(result, []);
});

// 7. Non‑array input returns empty array
test('non‑array input returns empty array', () => {
  assert.deepStrictEqual(playerTackleCounts(null), []);
  assert.deepStrictEqual(playerTackleCounts({}), []);
  assert.deepStrictEqual(playerTackleCounts('string'), []);
});

// 8. Input array is not mutated
test('does not mutate the original events array', () => {
  const events = [
    { playerId: 1, type: 'Tackle' },
    { playerId: 2, type: 'Pass' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerTackleCounts(events);
  assert.deepStrictEqual(events, copy);
});
