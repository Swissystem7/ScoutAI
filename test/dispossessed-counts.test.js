const assert = require('node:assert/strict');
const test = require('node:test');
const { dispossessedCounts } = require('../src/lib/dispossessed-counts.js');

test('counts dispossessed events per player', () => {
  const events = [
    { playerId: 10, type: 'Dispossessed' },
    { playerId: 10, type: 'Dispossessed' },
    { playerId: 20, type: 'Dispossessed' }
  ];
  assert.deepEqual(dispossessedCounts(events), [
    { playerId: 10, dispossessed: 2 },
    { playerId: 20, dispossessed: 1 }
  ]);
});

test('ignores other event types and missing types', () => {
  const events = [
    { playerId: 10, type: 'Dispossessed' },
    { playerId: 10, type: 'Shot' },
    { playerId: 10, type: 'Pass' },
    { playerId: 10, type: 'dispossessed' },
    { playerId: 10 }
  ];
  assert.deepEqual(dispossessedCounts(events), [{ playerId: 10, dispossessed: 1 }]);
});

test('ignores missing or invalid playerId and non-object events', () => {
  const events = [
    { type: 'Dispossessed' },
    { playerId: null, type: 'Dispossessed' },
    { playerId: undefined, type: 'Dispossessed' },
    { playerId: '', type: 'Dispossessed' },
    { playerId: '   ', type: 'Dispossessed' },
    { playerId: Number.NaN, type: 'Dispossessed' },
    null,
    'Dispossessed',
    { playerId: 7, type: 'Dispossessed' }
  ];
  assert.deepEqual(dispossessedCounts(events), [{ playerId: 7, dispossessed: 1 }]);
});

test('orders results by dispossessed count descending', () => {
  const events = [
    { playerId: 1, type: 'Dispossessed' },
    { playerId: 3, type: 'Dispossessed' },
    { playerId: 3, type: 'Dispossessed' },
    { playerId: 3, type: 'Dispossessed' },
    { playerId: 2, type: 'Dispossessed' },
    { playerId: 2, type: 'Dispossessed' }
  ];
  assert.deepEqual(dispossessedCounts(events), [
    { playerId: 3, dispossessed: 3 },
    { playerId: 2, dispossessed: 2 },
    { playerId: 1, dispossessed: 1 }
  ]);
});

test('breaks ties by playerId ascending', () => {
  const numericEvents = [
    { playerId: 30, type: 'Dispossessed' },
    { playerId: 2, type: 'Dispossessed' },
    { playerId: 10, type: 'Dispossessed' }
  ];
  assert.deepEqual(dispossessedCounts(numericEvents), [
    { playerId: 2, dispossessed: 1 },
    { playerId: 10, dispossessed: 1 },
    { playerId: 30, dispossessed: 1 }
  ]);

  const stringEvents = [
    { playerId: 'p-c', type: 'Dispossessed' },
    { playerId: 'p-a', type: 'Dispossessed' },
    { playerId: 'p-b', type: 'Dispossessed' }
  ];
  assert.deepEqual(dispossessedCounts(stringEvents), [
    { playerId: 'p-a', dispossessed: 1 },
    { playerId: 'p-b', dispossessed: 1 },
    { playerId: 'p-c', dispossessed: 1 }
  ]);
});

test('handles empty input array', () => {
  assert.deepEqual(dispossessedCounts([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'Dispossessed', 123, true]) {
    assert.deepEqual(dispossessedCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = Object.freeze([
    Object.freeze({ playerId: 20, type: 'Dispossessed' }),
    Object.freeze({ playerId: 10, type: 'Dispossessed' }),
    Object.freeze({ playerId: 10, type: 'Pass' })
  ]);
  const snapshot = JSON.parse(JSON.stringify(events));
  const result = dispossessedCounts(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { playerId: 10, dispossessed: 1 },
    { playerId: 20, dispossessed: 1 }
  ]);
});

test('supports string playerIds and numeric zero playerId', () => {
  const events = [
    { playerId: 0, type: 'Dispossessed' },
    { playerId: 'p1', type: 'Dispossessed' },
    { playerId: 'p1', type: 'Dispossessed' }
  ];
  assert.deepEqual(dispossessedCounts(events), [
    { playerId: 'p1', dispossessed: 2 },
    { playerId: 0, dispossessed: 1 }
  ]);
});
