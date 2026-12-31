const assert = require('node:assert/strict');
const test = require('node:test');
const { playerOffsideCounts } = require('../src/lib/player-offside-counts.js');

test('counts offsides per player', () => {
  const events = [
    { playerId: 'p1', type: 'Offside' },
    { playerId: 'p2', type: 'Offside' },
    { playerId: 'p1', type: 'Offside' },
    { playerId: 'p3', type: 'Offside' },
    { playerId: 'p1', type: 'Offside' }
  ];

  assert.deepEqual(playerOffsideCounts(events), [
    { playerId: 'p1', offsides: 3 },
    { playerId: 'p2', offsides: 1 },
    { playerId: 'p3', offsides: 1 }
  ]);
});

test('ignores non-offside events', () => {
  const events = [
    { playerId: 'p1', type: 'Shot' },
    { playerId: 'p1', type: 'Pass' },
    { playerId: 'p2', type: 'offside' },
    { playerId: 'p2', type: 'Offside' },
    { playerId: 'p3', type: null },
    { playerId: 'p3' }
  ];

  assert.deepEqual(playerOffsideCounts(events), [{ playerId: 'p2', offsides: 1 }]);
});

test('ignores events with missing or invalid playerId', () => {
  const events = [
    { type: 'Offside' },
    { playerId: null, type: 'Offside' },
    { playerId: undefined, type: 'Offside' },
    { playerId: '', type: 'Offside' },
    { playerId: Number.NaN, type: 'Offside' },
    { playerId: Number.POSITIVE_INFINITY, type: 'Offside' },
    null,
    'Offside',
    { playerId: 0, type: 'Offside' },
    { playerId: 'p4', type: 'Offside' }
  ];

  assert.deepEqual(playerOffsideCounts(events), [
    { playerId: 0, offsides: 1 },
    { playerId: 'p4', offsides: 1 }
  ]);
});

test('sorts by offsides descending then playerId ascending on ties', () => {
  const events = [
    { playerId: 'p3', type: 'Offside' },
    { playerId: 'p2', type: 'Offside' },
    { playerId: 'p2', type: 'Offside' },
    { playerId: 'p1', type: 'Offside' },
    { playerId: 'p1', type: 'Offside' },
    { playerId: 'p4', type: 'Offside' },
    { playerId: 'p4', type: 'Offside' },
    { playerId: 'p4', type: 'Offside' }
  ];

  assert.deepEqual(playerOffsideCounts(events), [
    { playerId: 'p4', offsides: 3 },
    { playerId: 'p1', offsides: 2 },
    { playerId: 'p2', offsides: 2 },
    { playerId: 'p3', offsides: 1 }
  ]);
});

test('sorts tied numeric playerIds numerically ascending', () => {
  const events = [
    { playerId: 10, type: 'Offside' },
    { playerId: 2, type: 'Offside' },
    { playerId: 1, type: 'Offside' }
  ];

  assert.deepEqual(playerOffsideCounts(events), [
    { playerId: 1, offsides: 1 },
    { playerId: 2, offsides: 1 },
    { playerId: 10, offsides: 1 }
  ]);
});

test('handles a single player with multiple offsides', () => {
  const events = [
    { playerId: 9, type: 'Offside' },
    { playerId: 9, type: 'Shot' },
    { playerId: 9, type: 'Offside' }
  ];

  assert.deepEqual(playerOffsideCounts(events), [{ playerId: 9, offsides: 2 }]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerOffsideCounts([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(playerOffsideCounts(null), []);
  assert.deepEqual(playerOffsideCounts(undefined), []);
  assert.deepEqual(playerOffsideCounts({ playerId: 'p1', type: 'Offside' }), []);
  assert.deepEqual(playerOffsideCounts('Offside'), []);
  assert.deepEqual(playerOffsideCounts(42), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    { playerId: 'p2', type: 'Offside' },
    { playerId: 'p1', type: 'Shot' },
    { playerId: 'p1', type: 'Offside' }
  ];
  const snapshot = structuredClone(events);

  const result = playerOffsideCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 'p1', offsides: 1 },
    { playerId: 'p2', offsides: 1 }
  ]);
});
