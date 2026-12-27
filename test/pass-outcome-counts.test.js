const assert = require('node:assert/strict');
const test = require('node:test');
const { passOutcomeCounts } = require('../src/lib/pass-outcome-counts.js');

test('counts complete and incomplete passes per player', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', outcome: 'Complete' },
    { playerId: 'p1', type: 'Pass', outcome: 'Incomplete' },
    { playerId: 'p1', type: 'Pass', outcome: 'Incomplete' },
    { playerId: 'p2', type: 'Pass', outcome: 'Complete' },
    { playerId: 'p2', type: 'Pass', outcome: 'Out' }
  ];
  assert.deepEqual(passOutcomeCounts(events), [
    { playerId: 'p1', complete: 1, incomplete: 2, total: 3 },
    { playerId: 'p2', complete: 1, incomplete: 1, total: 2 }
  ]);
});

test('treats undefined, null, and empty string outcome as complete', () => {
  const events = [
    { playerId: 5, type: 'Pass' },
    { playerId: 5, type: 'Pass', outcome: null },
    { playerId: 5, type: 'Pass', outcome: '' },
    { playerId: 5, type: 'Pass', outcome: 'Complete' }
  ];
  assert.deepEqual(passOutcomeCounts(events), [{ playerId: 5, complete: 4, incomplete: 0, total: 4 }]);
});

test('ignores non-pass events', () => {
  const events = [
    { playerId: 10, type: 'Shot', outcome: 'Complete' },
    { playerId: 10, type: 'Pass', outcome: 'Complete' },
    { playerId: 10, type: 'Carry', outcome: null },
    { playerId: 10, type: 'Pass', outcome: 'Incomplete' }
  ];
  assert.deepEqual(passOutcomeCounts(events), [{ playerId: 10, complete: 1, incomplete: 1, total: 2 }]);
});

test('ignores events with missing or invalid playerId', () => {
  const events = [
    { type: 'Pass', outcome: 'Complete' },
    { playerId: undefined, type: 'Pass', outcome: 'Complete' },
    { playerId: null, type: 'Pass', outcome: 'Complete' },
    { playerId: '', type: 'Pass', outcome: 'Complete' },
    { playerId: NaN, type: 'Pass', outcome: 'Complete' },
    { playerId: 42, type: 'Pass', outcome: 'Complete' }
  ];
  assert.deepEqual(passOutcomeCounts(events), [{ playerId: 42, complete: 1, incomplete: 0, total: 1 }]);
});

test('verifies total sum equals complete plus incomplete', () => {
  const events = [
    { playerId: 'x', type: 'Pass', outcome: 'Complete' },
    { playerId: 'x', type: 'Pass', outcome: 'Incomplete' },
    { playerId: 'x', type: 'Pass', outcome: 'Pass Offside' },
    { playerId: 'x', type: 'Pass' }
  ];
  const result = passOutcomeCounts(events);
  assert.equal(result.length, 1);
  const row = result[0];
  assert.equal(row.total, row.complete + row.incomplete);
  assert.equal(row.complete, 2);
  assert.equal(row.incomplete, 2);
  assert.equal(row.total, 4);
});

test('orders by total descending then playerId ascending on ties', () => {
  const numericEvents = [
    { playerId: 20, type: 'Pass', outcome: 'Complete' },
    { playerId: 10, type: 'Pass', outcome: 'Complete' },
    { playerId: 10, type: 'Pass', outcome: 'Incomplete' },
    { playerId: 5, type: 'Pass', outcome: 'Complete' },
    { playerId: 5, type: 'Pass', outcome: 'Incomplete' }
  ];
  assert.deepEqual(passOutcomeCounts(numericEvents), [
    { playerId: 5, complete: 1, incomplete: 1, total: 2 },
    { playerId: 10, complete: 1, incomplete: 1, total: 2 },
    { playerId: 20, complete: 1, incomplete: 0, total: 1 }
  ]);

  const stringEvents = [
    { playerId: 'charlie', type: 'Pass', outcome: 'Complete' },
    { playerId: 'alice', type: 'Pass', outcome: 'Complete' },
    { playerId: 'bob', type: 'Pass', outcome: 'Complete' }
  ];
  assert.deepEqual(passOutcomeCounts(stringEvents), [
    { playerId: 'alice', complete: 1, incomplete: 0, total: 1 },
    { playerId: 'bob', complete: 1, incomplete: 0, total: 1 },
    { playerId: 'charlie', complete: 1, incomplete: 0, total: 1 }
  ]);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(passOutcomeCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { playerId: 1, type: 'Pass', outcome: 'Incomplete' },
    { playerId: 2, type: 'Pass', outcome: 'Complete' }
  ];
  const snapshot = structuredClone(events);
  passOutcomeCounts(events);
  assert.deepEqual(events, snapshot);
});
