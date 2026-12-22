const test = require('node:test');
const assert = require('node:assert/strict');
const { passLengthProfile } = require('../src/lib/pass-length-profile');

test('returns empty array for non‑array input', () => {
  assert.deepStrictEqual(passLengthProfile(null), []);
  assert.deepStrictEqual(passLengthProfile(undefined), []);
  assert.deepStrictEqual(passLengthProfile({}), []);
});

test('ignores events that are not Pass type', () => {
  const events = [
    { playerId: 1, type: 'Shot', length: 20 },
    { playerId: 1, type: 'Pass', length: 10 }
  ];
  const res = passLengthProfile(events);
  assert.strictEqual(res.length, 1);
  assert.deepStrictEqual(res[0], {
    playerId: 1,
    short: 1,
    medium: 0,
    long: 0,
    total: 1,
    averageLength: 10
  });
});

test('ignores invalid lengths (negative, NaN, non‑numeric)', () => {
  const events = [
    { playerId: 2, type: 'Pass', length: -5 },
    { playerId: 2, type: 'Pass', length: NaN },
    { playerId: 2, type: 'Pass', length: '20' },
    { playerId: 2, type: 'Pass', length: 25 }
  ];
  const res = passLengthProfile(events);
  assert.strictEqual(res.length, 1);
  assert.deepStrictEqual(res[0], {
    playerId: 2,
    short: 0,
    medium: 1,
    long: 0,
    total: 1,
    averageLength: 25
  });
});

test('correctly buckets at boundaries 15 and 30', () => {
  const events = [
    { playerId: 3, type: 'Pass', length: 14.9 },
    { playerId: 3, type: 'Pass', length: 15 },
    { playerId: 3, type: 'Pass', length: 29.9 },
    { playerId: 3, type: 'Pass', length: 30 }
  ];
  const res = passLengthProfile(events);
  assert.deepStrictEqual(res[0], {
    playerId: 3,
    short: 1,
    medium: 2,
    long: 1,
    total: 4,
    averageLength: Math.round(((14.9 + 15 + 29.9 + 30) / 4) * 100) / 100
  });
});

test('aggregates counts per player and sorts by playerId', () => {
  const events = [
    { playerId: 5, type: 'Pass', length: 10 },
    { playerId: 4, type: 'Pass', length: 35 },
    { playerId: 5, type: 'Pass', length: 20 },
    { playerId: 4, type: 'Pass', length: 5 }
  ];
  const res = passLengthProfile(events);
  assert.strictEqual(res.length, 2);
  // playerId 4 should come first
  assert.deepStrictEqual(res[0], {
    playerId: 4,
    short: 1,
    medium: 0,
    long: 1,
    total: 2,
    averageLength: Math.round(((35 + 5) / 2) * 100) / 100
  });
  // playerId 5 second
  assert.deepStrictEqual(res[1], {
    playerId: 5,
    short: 1,
    medium: 1,
    long: 0,
    total: 2,
    averageLength: Math.round(((10 + 20) / 2) * 100) / 100
  });
});

test('does not mutate the original events array', () => {
  const original = [
    { playerId: 7, type: 'Pass', length: 12 },
    { playerId: 7, type: 'Pass', length: 18 }
  ];
  const copy = JSON.parse(JSON.stringify(original));
  passLengthProfile(original);
  assert.deepStrictEqual(original, copy);
});
