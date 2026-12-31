const assert = require('node:assert/strict');
const test = require('node:test');
const { playerAssistCounts } = require('../src/lib/player-assist-counts.js');

test('counts assists per player', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', assist: true },
    { playerId: 'p2', type: 'Pass', assist: true },
    { playerId: 'p1', type: 'Pass', assist: true },
    { playerId: 'p1', type: 'Pass', assist: true }
  ];

  assert.deepEqual(playerAssistCounts(events), [
    { playerId: 'p1', assists: 3 },
    { playerId: 'p2', assists: 1 }
  ]);
});

test('ignores passes without assist', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', assist: false },
    { playerId: 'p1', type: 'Pass' },
    { playerId: 'p1', type: 'Pass', assist: null },
    { playerId: 'p1', type: 'Pass', assist: 'true' },
    { playerId: 'p1', type: 'Pass', assist: 1 },
    { playerId: 'p2', type: 'Pass', assist: true }
  ];

  assert.deepEqual(playerAssistCounts(events), [{ playerId: 'p2', assists: 1 }]);
});

test('ignores non-pass events', () => {
  const events = [
    { playerId: 'p1', type: 'Shot', assist: true },
    { playerId: 'p1', type: 'Carry', assist: true },
    { playerId: 'p1', type: 'pass', assist: true },
    { playerId: 'p2', type: 'Pass', assist: true }
  ];

  assert.deepEqual(playerAssistCounts(events), [{ playerId: 'p2', assists: 1 }]);
});

test('ignores events with missing playerId', () => {
  const events = [
    { type: 'Pass', assist: true },
    { playerId: undefined, type: 'Pass', assist: true },
    { playerId: null, type: 'Pass', assist: true },
    { playerId: '', type: 'Pass', assist: true },
    { playerId: 'p1', type: 'Pass', assist: true }
  ];

  assert.deepEqual(playerAssistCounts(events), [{ playerId: 'p1', assists: 1 }]);
});

test('ignores malformed entries', () => {
  const events = [null, undefined, 'Pass', 42, { playerId: 'p1', type: 'Pass', assist: true }];

  assert.deepEqual(playerAssistCounts(events), [{ playerId: 'p1', assists: 1 }]);
});

test('sorts by assists descending then playerId ascending on ties', () => {
  const events = [
    { playerId: 'charlie', type: 'Pass', assist: true },
    { playerId: 'alpha', type: 'Pass', assist: true },
    { playerId: 'bravo', type: 'Pass', assist: true },
    { playerId: 'bravo', type: 'Pass', assist: true },
    { playerId: 'delta', type: 'Pass', assist: true },
    { playerId: 'delta', type: 'Pass', assist: true }
  ];

  assert.deepEqual(playerAssistCounts(events), [
    { playerId: 'bravo', assists: 2 },
    { playerId: 'delta', assists: 2 },
    { playerId: 'alpha', assists: 1 },
    { playerId: 'charlie', assists: 1 }
  ]);
});

test('sorts numeric playerIds numerically on ties', () => {
  const events = [
    { playerId: 10, type: 'Pass', assist: true },
    { playerId: 2, type: 'Pass', assist: true },
    { playerId: 1, type: 'Pass', assist: true }
  ];

  assert.deepEqual(playerAssistCounts(events), [
    { playerId: 1, assists: 1 },
    { playerId: 2, assists: 1 },
    { playerId: 10, assists: 1 }
  ]);
});

test('returns an empty array for empty input', () => {
  assert.deepEqual(playerAssistCounts([]), []);
});

test('returns an empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(playerAssistCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ playerId: 'p2', type: 'Pass', assist: true }),
    Object.freeze({ playerId: 'p1', type: 'Pass', assist: true }),
    Object.freeze({ playerId: 'p2', type: 'Pass', assist: false })
  ];
  const snapshot = events.map((event) => ({ ...event }));
  Object.freeze(events);

  const result = playerAssistCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 'p1', assists: 1 },
    { playerId: 'p2', assists: 1 }
  ]);
});
