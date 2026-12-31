const assert = require('node:assert/strict');
const test = require('node:test');
const { interceptionCounts } = require('../src/lib/interception-counts.js');

test('counts interceptions per player', () => {
  const events = [
    { playerId: 'p1', type: 'Interception', outcome: 'Won' },
    { playerId: 'p2', type: 'Interception', outcome: 'Lost' },
    { playerId: 'p1', type: 'Interception', outcome: 'Lost In Play' },
    { playerId: 'p1', type: 'Interception', outcome: 'Success' }
  ];

  assert.deepEqual(interceptionCounts(events), [
    { playerId: 'p1', interceptions: 3, won: 2 },
    { playerId: 'p2', interceptions: 1, won: 0 }
  ]);
});

test('counts Won, Success, and Success In Play outcomes as won', () => {
  const events = [
    { playerId: 'p1', type: 'Interception', outcome: 'Won' },
    { playerId: 'p1', type: 'Interception', outcome: 'Success' },
    { playerId: 'p1', type: 'Interception', outcome: 'Success In Play' }
  ];

  assert.deepEqual(interceptionCounts(events), [{ playerId: 'p1', interceptions: 3, won: 3 }]);
});

test('does not count lost or missing outcomes as won', () => {
  const events = [
    { playerId: 'p1', type: 'Interception', outcome: 'Lost' },
    { playerId: 'p1', type: 'Interception', outcome: 'Lost In Play' },
    { playerId: 'p1', type: 'Interception', outcome: 'Lost Out' },
    { playerId: 'p1', type: 'Interception' },
    { playerId: 'p1', type: 'Interception', outcome: null }
  ];

  assert.deepEqual(interceptionCounts(events), [{ playerId: 'p1', interceptions: 5, won: 0 }]);
});

test('ignores events with other types', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', outcome: 'Won' },
    { playerId: 'p1', type: 'Shot', outcome: 'Success' },
    { playerId: 'p2', type: 'Tackle', outcome: 'Won' },
    { playerId: 'p2', type: 'interception', outcome: 'Won' },
    { playerId: 'p3', type: 'Interception', outcome: 'Won' }
  ];

  assert.deepEqual(interceptionCounts(events), [{ playerId: 'p3', interceptions: 1, won: 1 }]);
});

test('ignores events with missing playerId and malformed entries', () => {
  const events = [
    null,
    undefined,
    'Interception',
    { type: 'Interception', outcome: 'Won' },
    { playerId: undefined, type: 'Interception', outcome: 'Won' },
    { playerId: null, type: 'Interception', outcome: 'Success' },
    { playerId: '', type: 'Interception', outcome: 'Success In Play' },
    { playerId: 0, type: 'Interception', outcome: 'Won' }
  ];

  assert.deepEqual(interceptionCounts(events), [{ playerId: 0, interceptions: 1, won: 1 }]);
});

test('sorts by interceptions descending then playerId ascending on ties', () => {
  const events = [
    { playerId: 'charlie', type: 'Interception', outcome: 'Won' },
    { playerId: 'alpha', type: 'Interception', outcome: 'Lost' },
    { playerId: 'bravo', type: 'Interception', outcome: 'Won' },
    { playerId: 'bravo', type: 'Interception', outcome: 'Success' },
    { playerId: 'delta', type: 'Interception', outcome: 'Lost' },
    { playerId: 'delta', type: 'Interception', outcome: 'Won' }
  ];

  assert.deepEqual(interceptionCounts(events), [
    { playerId: 'bravo', interceptions: 2, won: 2 },
    { playerId: 'delta', interceptions: 2, won: 1 },
    { playerId: 'alpha', interceptions: 1, won: 0 },
    { playerId: 'charlie', interceptions: 1, won: 1 }
  ]);
});

test('sorts numeric playerIds numerically on ties', () => {
  const events = [
    { playerId: 10, type: 'Interception', outcome: 'Won' },
    { playerId: 2, type: 'Interception', outcome: 'Lost' },
    { playerId: 1, type: 'Interception', outcome: 'Success' }
  ];

  assert.deepEqual(interceptionCounts(events), [
    { playerId: 1, interceptions: 1, won: 1 },
    { playerId: 2, interceptions: 1, won: 0 },
    { playerId: 10, interceptions: 1, won: 1 }
  ]);
});

test('returns an empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(interceptionCounts(input), []);
  }
  assert.deepEqual(interceptionCounts([]), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ playerId: 'p2', type: 'Interception', outcome: 'Won' }),
    Object.freeze({ playerId: 'p1', type: 'Interception', outcome: 'Success In Play' }),
    Object.freeze({ playerId: 'p2', type: 'Pass', outcome: 'Won' })
  ];
  const snapshot = events.map((event) => ({ ...event }));
  Object.freeze(events);

  const result = interceptionCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 'p1', interceptions: 1, won: 1 },
    { playerId: 'p2', interceptions: 1, won: 1 }
  ]);
});
