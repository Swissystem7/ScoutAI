const test = require('node:test');
const assert = require('node:assert/strict');
const { clearanceCounts } = require('../src/lib/clearance-counts');

test('basic counting per player', () => {
  const events = [
    { type: 'Clearance', playerId: 1 },
    { type: 'Clearance', playerId: 2 },
    { type: 'Clearance', playerId: 1 }
  ];
  const result = clearanceCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 1, clearances: 2, headed: 0 },
    { playerId: 2, clearances: 1, headed: 0 }
  ]);
});

test('headed clearances are counted', () => {
  const events = [
    { type: 'Clearance', playerId: 5, head: true },
    { type: 'Clearance', playerId: 5, head: false },
    { type: 'Clearance', playerId: 5, head: true }
  ];
  const result = clearanceCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 5, clearances: 3, headed: 2 }
  ]);
});

test('non‑headed clearances do not increase headed count', () => {
  const events = [
    { type: 'Clearance', playerId: 3 },
    { type: 'Clearance', playerId: 3, head: false }
  ];
  const result = clearanceCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 3, clearances: 2, headed: 0 }
  ]);
});

test('events of other types are ignored', () => {
  const events = [
    { type: 'Pass', playerId: 1 },
    { type: 'Shot', playerId: 1 }
  ];
  const result = clearanceCounts(events);
  assert.deepStrictEqual(result, []);
});

test('events missing playerId are ignored', () => {
  const events = [
    { type: 'Clearance' },
    { type: 'Clearance', playerId: null },
    { type: 'Clearance', playerId: undefined }
  ];
  const result = clearanceCounts(events);
  assert.deepStrictEqual(result, []);
});

test('sorting: clearances descending then playerId ascending', () => {
  const events = [
    { type: 'Clearance', playerId: 2 },
    { type: 'Clearance', playerId: 1 },
    { type: 'Clearance', playerId: 2 },
    { type: 'Clearance', playerId: 3 },
    { type: 'Clearance', playerId: 3 },
    { type: 'Clearance', playerId: 3 }
  ];
  const result = clearanceCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 3, clearances: 3, headed: 0 },
    { playerId: 2, clearances: 2, headed: 0 },
    { playerId: 1, clearances: 1, headed: 0 }
  ]);
});

test('non‑array input returns empty array', () => {
  assert.deepStrictEqual(clearanceCounts(null), []);
  assert.deepStrictEqual(clearanceCounts(undefined), []);
  assert.deepStrictEqual(clearanceCounts({}), []);
});

test('original input array is not mutated', () => {
  const events = [
    { type: 'Clearance', playerId: 4, head: true },
    { type: 'Clearance', playerId: 4, head: false }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  clearanceCounts(events);
  assert.deepStrictEqual(events, copy);
});
