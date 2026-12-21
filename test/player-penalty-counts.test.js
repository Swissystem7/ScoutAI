'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { playerPenaltyCounts } = require('../src/lib/player-penalty-counts.js');

test('counts penalties taken and scored per player', () => {
  const events = [
    { player: 'Alice', type: 'penalty', scored: true },
    { player: 'Bob', type: 'penalty', scored: false },
    { player: 'Alice', type: 'penalty', scored: false },
    { player: 'Alice', type: 'penalty', scored: true }
  ];

  assert.deepEqual(playerPenaltyCounts(events), [
    { player: 'Alice', taken: 3, scored: 2 },
    { player: 'Bob', taken: 1, scored: 0 }
  ]);
});

test('matches penalty type case-insensitively', () => {
  const events = [
    { player: 'Alice', type: 'Penalty', scored: true },
    { player: 'Alice', type: 'PENALTY', scored: true },
    { player: 'Alice', type: 'PeNaLtY', scored: false },
    { player: 'Bob', type: 'penalty', scored: true }
  ];

  assert.deepEqual(playerPenaltyCounts(events), [
    { player: 'Alice', taken: 3, scored: 2 },
    { player: 'Bob', taken: 1, scored: 1 }
  ]);
});

test('ignores events with other types', () => {
  const events = [
    { player: 'Alice', type: 'shot', scored: true },
    { player: 'Alice', type: 'pass', scored: true },
    { player: 'Alice', type: 'penalties', scored: true },
    { player: 'Alice', type: '', scored: true },
    { player: 'Bob', type: 'penalty', scored: true }
  ];

  assert.deepEqual(playerPenaltyCounts(events), [{ player: 'Bob', taken: 1, scored: 1 }]);
});

test('ignores events with non-boolean scored', () => {
  const events = [
    { player: 'Alice', type: 'penalty', scored: 'true' },
    { player: 'Alice', type: 'penalty', scored: 1 },
    { player: 'Alice', type: 'penalty', scored: 0 },
    { player: 'Alice', type: 'penalty', scored: null },
    { player: 'Alice', type: 'penalty', scored: undefined },
    { player: 'Alice', type: 'penalty' },
    { player: 'Alice', type: 'penalty', scored: true }
  ];

  assert.deepEqual(playerPenaltyCounts(events), [{ player: 'Alice', taken: 1, scored: 1 }]);
});

test('ignores events with missing, empty, or non-string player', () => {
  const events = [
    { type: 'penalty', scored: true },
    { player: '', type: 'penalty', scored: true },
    { player: '   ', type: 'penalty', scored: true },
    { player: null, type: 'penalty', scored: true },
    { player: undefined, type: 'penalty', scored: true },
    { player: 42, type: 'penalty', scored: true },
    { player: { name: 'Alice' }, type: 'penalty', scored: true },
    null,
    undefined,
    'penalty',
    { player: 'Alice', type: 'penalty', scored: false }
  ];

  assert.deepEqual(playerPenaltyCounts(events), [{ player: 'Alice', taken: 1, scored: 0 }]);
});

test('orders by scored descending and breaks ties by player ascending', () => {
  const events = [
    { player: 'Zoe', type: 'penalty', scored: true },
    { player: 'Alice', type: 'penalty', scored: true },
    { player: 'Alice', type: 'penalty', scored: true },
    { player: 'Mia', type: 'penalty', scored: true },
    { player: 'Mia', type: 'penalty', scored: false },
    { player: 'Bob', type: 'penalty', scored: false }
  ];

  assert.deepEqual(playerPenaltyCounts(events), [
    { player: 'Alice', taken: 2, scored: 2 },
    { player: 'Mia', taken: 2, scored: 1 },
    { player: 'Zoe', taken: 1, scored: 1 },
    { player: 'Bob', taken: 1, scored: 0 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerPenaltyCounts([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(playerPenaltyCounts(null), []);
  assert.deepEqual(playerPenaltyCounts(undefined), []);
  assert.deepEqual(playerPenaltyCounts({}), []);
  assert.deepEqual(playerPenaltyCounts('events'), []);
  assert.deepEqual(playerPenaltyCounts(123), []);
  assert.deepEqual(playerPenaltyCounts(true), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ player: 'Bob', type: 'penalty', scored: true }),
    Object.freeze({ player: 'Alice', type: 'penalty', scored: true }),
    Object.freeze({ player: 'Alice', type: 'penalty', scored: false })
  ];
  Object.freeze(events);

  const snapshot = structuredClone(events);
  const result = playerPenaltyCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { player: 'Alice', taken: 2, scored: 1 },
    { player: 'Bob', taken: 1, scored: 1 }
  ]);
});

test('counts a missed penalty as taken but not scored', () => {
  const events = [
    { player: 'Alice', type: 'penalty', scored: false },
    { player: 'Alice', type: 'penalty', scored: false }
  ];

  assert.deepEqual(playerPenaltyCounts(events), [{ player: 'Alice', taken: 2, scored: 0 }]);
});
