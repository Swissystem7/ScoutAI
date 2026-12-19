const assert = require('node:assert/strict');
const test = require('node:test');
const { touchThirds } = require('../src/lib/touch-thirds.js');

test('third boundaries (defensive, middle, attacking)', () => {
  const events = [
    { playerId: 1, location: [0, 10] },
    { playerId: 1, location: [39.9, 10] },
    { playerId: 1, location: [40, 10] },
    { playerId: 1, location: [79.9, 10] },
    { playerId: 1, location: [80, 10] },
    { playerId: 1, location: [120, 10] }
  ];
  const result = touchThirds(events);
  assert.deepEqual(result, [
    { playerId: 1, defensive: 2, middle: 2, attacking: 2, total: 6 }
  ]);
});

test('counts per player with multiple players', () => {
  const events = [
    { playerId: 10, location: [10, 20] },
    { playerId: 10, location: [50, 20] },
    { playerId: 20, location: [100, 20] },
    { playerId: 20, location: [110, 20] }
  ];
  const result = touchThirds(events);
  assert.deepEqual(result, [
    { playerId: 10, defensive: 1, middle: 1, attacking: 0, total: 2 },
    { playerId: 20, defensive: 0, middle: 0, attacking: 2, total: 2 }
  ]);
});

test('custom pitch length', () => {
  const events = [
    { playerId: 1, location: [10, 10] },
    { playerId: 1, location: [40, 10] },
    { playerId: 1, location: [75, 10] }
  ];
  const result = touchThirds(events, 90);
  assert.deepEqual(result, [
    { playerId: 1, defensive: 1, middle: 1, attacking: 1, total: 3 }
  ]);
});

test('x outside pitch ignored', () => {
  const events = [
    { playerId: 1, location: [-1, 10] },
    { playerId: 1, location: [121, 10] },
    { playerId: 1, location: [10, 10] }
  ];
  const result = touchThirds(events);
  assert.deepEqual(result, [
    { playerId: 1, defensive: 1, middle: 0, attacking: 0, total: 1 }
  ]);
});

test('invalid location ignored', () => {
  const events = [
    { playerId: 1, location: 'not an array' },
    { playerId: 1, location: [] },
    { playerId: 1, location: ['abc', 10] },
    { playerId: 1, location: null },
    { playerId: 1 },
    { playerId: 1, location: [50] },
    { playerId: 1, location: [50, 10] }
  ];
  const result = touchThirds(events);
  assert.deepEqual(result, [
    { playerId: 1, defensive: 0, middle: 1, attacking: 0, total: 1 }
  ]);
});

test('sorted by playerId ascending', () => {
  const events = [
    { playerId: 'b', location: [50, 10] },
    { playerId: 5, location: [50, 10] },
    { playerId: 2, location: [50, 10] },
    { playerId: 'a', location: [50, 10] }
  ];
  const result = touchThirds(events);
  assert.deepEqual(
    result.map((p) => p.playerId),
    [2, 5, 'a', 'b']
  );
});

test('non-array input returns empty array', () => {
  for (const input of [null, undefined, {}, 123, 'string', true]) {
    assert.deepEqual(touchThirds(input), []);
  }
});

test('inputs not mutated', () => {
  const events = [
    { playerId: 1, location: [50, 10] }
  ];
  const clone = JSON.parse(JSON.stringify(events));
  touchThirds(events, 120);
  assert.deepEqual(events, clone);
});
