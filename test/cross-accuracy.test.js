const test = require('node:test');
const assert = require('node:assert/strict');
const { crossAccuracy } = require('../src/lib/cross-accuracy');

test('accurate when no outcome is present', () => {
  const events = [{ playerId: 1, type: 'Pass', cross: true }];
  const res = crossAccuracy(events);
  assert.deepEqual(res, [{ playerId: 1, crosses: 1, accurate: 1, accuracy: 1 }]);
});

test('failed outcome is not counted as accurate', () => {
  const events = [{ playerId: 1, type: 'Pass', cross: true, outcome: 'failed' }];
  const res = crossAccuracy(events);
  assert.deepEqual(res, [{ playerId: 1, crosses: 1, accurate: 0, accuracy: 0 }]);
});

test('accuracy rounding to three decimals', () => {
  const events = [
    { playerId: 1, type: 'Pass', cross: true },
    { playerId: 1, type: 'Pass', cross: true, outcome: 'failed' },
    { playerId: 1, type: 'Pass', cross: true, outcome: 'failed' }
  ];
  // 1 accurate out of 3 crosses => 0.333 rounded to 0.333
  const res = crossAccuracy(events);
  assert.deepEqual(res, [{ playerId: 1, crosses: 3, accurate: 1, accuracy: 0.333 }]);
});

test('non‑cross passes are ignored', () => {
  const events = [
    { playerId: 1, type: 'Pass', cross: false },
    { playerId: 1, type: 'Shot', cross: true },
    { playerId: 1, type: 'Pass' } // cross undefined
  ];
  const res = crossAccuracy(events);
  assert.deepEqual(res, []);
});

test('sorting by crosses descending then playerId ascending', () => {
  const events = [
    { playerId: 2, type: 'Pass', cross: true },
    { playerId: 2, type: 'Pass', cross: true, outcome: 'failed' },
    { playerId: 1, type: 'Pass', cross: true },
    { playerId: 1, type: 'Pass', cross: true },
    { playerId: 3, type: 'Pass', cross: true }
  ];
  const res = crossAccuracy(events);
  // player 1: 2 crosses, player 2: 2 crosses, player 3: 1 cross
  // player 1 and 2 have same crosses, order by playerId ascending (1 then 2)
  assert.deepEqual(
    res.map((r) => r.playerId),
    [1, 2, 3]
  );
});

test('non‑array input returns empty array', () => {
  assert.deepEqual(crossAccuracy(null), []);
  assert.deepEqual(crossAccuracy(undefined), []);
  assert.deepEqual(crossAccuracy({}), []);
});

test('input array is not mutated', () => {
  const events = [
    { playerId: 1, type: 'Pass', cross: true },
    { playerId: 1, type: 'Pass', cross: true, outcome: 'failed' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  crossAccuracy(events);
  assert.deepEqual(events, copy);
});
