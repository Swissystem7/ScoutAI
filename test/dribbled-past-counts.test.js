const assert = require('node:assert/strict');
const test = require('node:test');
const { dribbledPastCounts } = require('../src/lib/dribbled-past-counts.js');

test('dribbledPastCounts: counts Dribbled Past events per player', () => {
  const events = [
    { playerId: 'p1', type: 'Dribbled Past' },
    { playerId: 'p2', type: 'Dribbled Past' },
    { playerId: 'p1', type: 'Dribbled Past' },
    { playerId: 'p1', type: 'Dribbled Past' }
  ];
  assert.deepStrictEqual(dribbledPastCounts(events), [
    { playerId: 'p1', dribbledPast: 3 },
    { playerId: 'p2', dribbledPast: 1 }
  ]);
});

test('dribbledPastCounts: ignores other event types', () => {
  const events = [
    { playerId: 'p1', type: 'Pass' },
    { playerId: 'p1', type: 'Shot' },
    { playerId: 'p1', type: 'Dribble' },
    { playerId: 'p1', type: 'dribbled past' },
    { playerId: 'p2', type: 'Dribbled Past' },
    { playerId: 'p2', type: 'Pressure' }
  ];
  assert.deepStrictEqual(dribbledPastCounts(events), [{ playerId: 'p2', dribbledPast: 1 }]);
});

test('dribbledPastCounts: ignores events with missing playerId or malformed entries', () => {
  const events = [
    { type: 'Dribbled Past' },
    { playerId: null, type: 'Dribbled Past' },
    { playerId: undefined, type: 'Dribbled Past' },
    { playerId: '', type: 'Dribbled Past' },
    null,
    undefined,
    'Dribbled Past',
    { playerId: 'p3', type: 'Dribbled Past' }
  ];
  assert.deepStrictEqual(dribbledPastCounts(events), [{ playerId: 'p3', dribbledPast: 1 }]);
});

test('dribbledPastCounts: orders results by dribbledPast descending', () => {
  const events = [
    { playerId: 'p1', type: 'Dribbled Past' },
    { playerId: 'p2', type: 'Dribbled Past' },
    { playerId: 'p2', type: 'Dribbled Past' },
    { playerId: 'p2', type: 'Dribbled Past' },
    { playerId: 'p3', type: 'Dribbled Past' },
    { playerId: 'p3', type: 'Dribbled Past' }
  ];
  assert.deepStrictEqual(dribbledPastCounts(events), [
    { playerId: 'p2', dribbledPast: 3 },
    { playerId: 'p3', dribbledPast: 2 },
    { playerId: 'p1', dribbledPast: 1 }
  ]);
});

test('dribbledPastCounts: breaks ties by playerId ascending', () => {
  const stringEvents = [
    { playerId: 'p3', type: 'Dribbled Past' },
    { playerId: 'p1', type: 'Dribbled Past' },
    { playerId: 'p2', type: 'Dribbled Past' }
  ];
  assert.deepStrictEqual(dribbledPastCounts(stringEvents), [
    { playerId: 'p1', dribbledPast: 1 },
    { playerId: 'p2', dribbledPast: 1 },
    { playerId: 'p3', dribbledPast: 1 }
  ]);

  const numericEvents = [
    { playerId: 10, type: 'Dribbled Past' },
    { playerId: 2, type: 'Dribbled Past' },
    { playerId: 0, type: 'Dribbled Past' }
  ];
  assert.deepStrictEqual(dribbledPastCounts(numericEvents), [
    { playerId: 0, dribbledPast: 1 },
    { playerId: 2, dribbledPast: 1 },
    { playerId: 10, dribbledPast: 1 }
  ]);
});

test('dribbledPastCounts: empty array returns empty array', () => {
  assert.deepStrictEqual(dribbledPastCounts([]), []);
});

test('dribbledPastCounts: non-array input returns empty array', () => {
  assert.deepStrictEqual(dribbledPastCounts(null), []);
  assert.deepStrictEqual(dribbledPastCounts(undefined), []);
  assert.deepStrictEqual(dribbledPastCounts('events'), []);
  assert.deepStrictEqual(dribbledPastCounts(42), []);
  assert.deepStrictEqual(dribbledPastCounts({ playerId: 'p1', type: 'Dribbled Past' }), []);
});

test('dribbledPastCounts: does not mutate input array or event objects', () => {
  const events = [
    { playerId: 'p2', type: 'Dribbled Past' },
    { playerId: 'p1', type: 'Dribbled Past' },
    { playerId: 'p2', type: 'Pass' }
  ];
  const snapshot = events.map((event) => ({ ...event }));
  const result = dribbledPastCounts(events);
  assert.deepStrictEqual(events, snapshot);
  assert.notStrictEqual(result, events);
});
