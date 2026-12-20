const assert = require('node:assert/strict');
const test = require('node:test');
const { playerInterceptionCounts } = require('../src/lib/player-interception-counts.js');

test('counts interceptions per player', () => {
  const events = [
    { playerId: 'p1', type: 'Interception' },
    { playerId: 'p2', type: 'Interception' },
    { playerId: 'p1', type: 'Interception' },
    { playerId: 'p1', type: 'Interception' }
  ];

  assert.deepEqual(playerInterceptionCounts(events), [
    { playerId: 'p1', interceptions: 3 },
    { playerId: 'p2', interceptions: 1 }
  ]);
});

test('non-interception ignored', () => {
  const events = [
    { playerId: 'p1', type: 'Pass' },
    { playerId: 'p1', type: 'Shot' },
    { playerId: 'p2', type: 'Interception' }
  ];

  assert.deepEqual(playerInterceptionCounts(events), [
    { playerId: 'p2', interceptions: 1 }
  ]);
});

test('missing playerId ignored', () => {
  const events = [
    { type: 'Interception' },
    { playerId: null, type: 'Interception' },
    { playerId: undefined, type: 'Interception' },
    { playerId: '', type: 'Interception' },
    { playerId: 'p1', type: 'Interception' }
  ];

  assert.deepEqual(playerInterceptionCounts(events), [
    { playerId: 'p1', interceptions: 1 }
  ]);
});

test('ordering and ties', () => {
  const events = [
    { playerId: 'charlie', type: 'Interception' },
    { playerId: 'alpha', type: 'Interception' },
    { playerId: 'bravo', type: 'Interception' },
    { playerId: 'bravo', type: 'Interception' },
    { playerId: 'delta', type: 'Interception' },
    { playerId: 'delta', type: 'Interception' }
  ];

  assert.deepEqual(playerInterceptionCounts(events), [
    { playerId: 'bravo', interceptions: 2 },
    { playerId: 'delta', interceptions: 2 },
    { playerId: 'alpha', interceptions: 1 },
    { playerId: 'charlie', interceptions: 1 }
  ]);
});

test('single player', () => {
  const events = [
    { playerId: 'p1', type: 'Interception' },
    { playerId: 'p1', type: 'Interception' }
  ];

  assert.deepEqual(playerInterceptionCounts(events), [
    { playerId: 'p1', interceptions: 2 }
  ]);
});

test('empty input', () => {
  assert.deepEqual(playerInterceptionCounts([]), []);
});

test('non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(playerInterceptionCounts(input), []);
  }
});

test('inputs not mutated', () => {
  const events = [
    Object.freeze({ playerId: 'p2', type: 'Interception' }),
    Object.freeze({ playerId: 'p1', type: 'Interception' }),
    Object.freeze({ playerId: 'p2', type: 'Pass' })
  ];
  const snapshot = events.map((event) => ({ ...event }));
  Object.freeze(events);

  const result = playerInterceptionCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 'p1', interceptions: 1 },
    { playerId: 'p2', interceptions: 1 }
  ]);
});
