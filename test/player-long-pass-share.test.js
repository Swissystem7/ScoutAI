'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { playerLongPassShare } = require('../src/lib/player-long-pass-share.js');

test('computes long pass share per player', () => {
  const events = [
    { player: 'Alice', type: 'pass', length: 10 },
    { player: 'Alice', type: 'pass', length: 35 },
    { player: 'Alice', type: 'pass', length: 40 },
    { player: 'Alice', type: 'pass', length: 5 },
    { player: 'Bob', type: 'pass', length: 50 },
    { player: 'Bob', type: 'pass', length: 12 }
  ];

  assert.deepEqual(playerLongPassShare(events), [
    { player: 'Alice', passes: 4, longPasses: 2, longShare: 0.5 },
    { player: 'Bob', passes: 2, longPasses: 1, longShare: 0.5 }
  ]);
});

test('boundary length 30 is long and 29.9 is not', () => {
  const events = [
    { player: 'Alice', type: 'pass', length: 30 },
    { player: 'Alice', type: 'pass', length: 29.9 },
    { player: 'Alice', type: 'pass', length: 0 }
  ];

  assert.deepEqual(playerLongPassShare(events), [{ player: 'Alice', passes: 3, longPasses: 1, longShare: 0.333 }]);
});

test('negative length is ignored', () => {
  const events = [
    { player: 'Alice', type: 'pass', length: -1 },
    { player: 'Alice', type: 'pass', length: -30 },
    { player: 'Alice', type: 'pass', length: 10 }
  ];

  assert.deepEqual(playerLongPassShare(events), [{ player: 'Alice', passes: 1, longPasses: 0, longShare: 0 }]);
});

test('non-pass types are ignored and pass matching is case-insensitive', () => {
  const events = [
    { player: 'Alice', type: 'shot', length: 40 },
    { player: 'Alice', type: 'duel', length: 40 },
    { player: 'Alice', type: 'Pass', length: 40 },
    { player: 'Alice', type: 'PASS', length: 10 },
    { player: 'Alice', type: 'pass', length: 10 },
    { player: 'Alice', type: 42, length: 10 },
    { player: 'Alice', length: 10 }
  ];

  assert.deepEqual(playerLongPassShare(events), [{ player: 'Alice', passes: 3, longPasses: 1, longShare: 0.333 }]);
});

test('non-finite and non-numeric lengths are ignored', () => {
  const events = [
    { player: 'Alice', type: 'pass', length: Number.NaN },
    { player: 'Alice', type: 'pass', length: Number.POSITIVE_INFINITY },
    { player: 'Alice', type: 'pass', length: Number.NEGATIVE_INFINITY },
    { player: 'Alice', type: 'pass', length: '40' },
    { player: 'Alice', type: 'pass', length: null },
    { player: 'Alice', type: 'pass' },
    { player: 'Alice', type: 'pass', length: 45 }
  ];

  assert.deepEqual(playerLongPassShare(events), [{ player: 'Alice', passes: 1, longPasses: 1, longShare: 1 }]);
});

test('numeric player is normalised to a string', () => {
  const events = [
    { player: 7, type: 'pass', length: 35 },
    { player: 7, type: 'pass', length: 10 },
    { player: '7', type: 'pass', length: 40 },
    { player: 0, type: 'pass', length: 10 },
    { player: Number.NaN, type: 'pass', length: 40 },
    { player: Number.POSITIVE_INFINITY, type: 'pass', length: 40 }
  ];

  assert.deepEqual(playerLongPassShare(events), [
    { player: '7', passes: 3, longPasses: 2, longShare: 0.667 },
    { player: '0', passes: 1, longPasses: 0, longShare: 0 }
  ]);
});

test('null and non-object records are ignored', () => {
  const events = [
    null,
    undefined,
    'not-an-object',
    42,
    true,
    { player: 'Alice', type: 'pass', length: 35 }
  ];

  assert.deepEqual(playerLongPassShare(events), [{ player: 'Alice', passes: 1, longPasses: 1, longShare: 1 }]);
});

test('player empty after trim is ignored and string players are trimmed', () => {
  const events = [
    { player: '', type: 'pass', length: 40 },
    { player: '   ', type: 'pass', length: 40 },
    { player: null, type: 'pass', length: 40 },
    { player: undefined, type: 'pass', length: 40 },
    { player: true, type: 'pass', length: 40 },
    { player: {}, type: 'pass', length: 40 },
    { type: 'pass', length: 40 },
    { player: '  Alice  ', type: 'pass', length: 40 },
    { player: 'Alice', type: 'pass', length: 10 }
  ];

  assert.deepEqual(playerLongPassShare(events), [{ player: 'Alice', passes: 2, longPasses: 1, longShare: 0.5 }]);
});

test('orders by longShare descending then player ascending on ties', () => {
  const events = [
    { player: 'Zara', type: 'pass', length: 40 },
    { player: 'Zara', type: 'pass', length: 10 },
    { player: 'Mia', type: 'pass', length: 40 },
    { player: 'Mia', type: 'pass', length: 40 },
    { player: 'Anna', type: 'pass', length: 40 },
    { player: 'Anna', type: 'pass', length: 10 }
  ];

  assert.deepEqual(playerLongPassShare(events), [
    { player: 'Mia', passes: 2, longPasses: 2, longShare: 1 },
    { player: 'Anna', passes: 2, longPasses: 1, longShare: 0.5 },
    { player: 'Zara', passes: 2, longPasses: 1, longShare: 0.5 }
  ]);
});

test('rounds longShare to 3 decimals', () => {
  const events = [
    { player: 'Alice', type: 'pass', length: 40 },
    { player: 'Alice', type: 'pass', length: 10 },
    { player: 'Alice', type: 'pass', length: 10 },
    { player: 'Bob', type: 'pass', length: 40 },
    { player: 'Bob', type: 'pass', length: 40 },
    { player: 'Bob', type: 'pass', length: 10 }
  ];

  assert.deepEqual(playerLongPassShare(events), [
    { player: 'Bob', passes: 3, longPasses: 2, longShare: 0.667 },
    { player: 'Alice', passes: 3, longPasses: 1, longShare: 0.333 }
  ]);
});

test('empty input returns an empty array', () => {
  assert.deepEqual(playerLongPassShare([]), []);
});

test('non-array input returns an empty array', () => {
  assert.deepEqual(playerLongPassShare(null), []);
  assert.deepEqual(playerLongPassShare(undefined), []);
  assert.deepEqual(playerLongPassShare({}), []);
  assert.deepEqual(playerLongPassShare('pass'), []);
  assert.deepEqual(playerLongPassShare(123), []);
  assert.deepEqual(playerLongPassShare(true), []);
});

test('does not mutate input', () => {
  const events = [
    Object.freeze({ player: 'Bob', type: 'pass', length: 10 }),
    Object.freeze({ player: 'Alice', type: 'pass', length: 40 }),
    Object.freeze({ player: 'Alice', type: 'pass', length: 10 })
  ];
  Object.freeze(events);

  const snapshot = structuredClone(events);
  const result = playerLongPassShare(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { player: 'Alice', passes: 2, longPasses: 1, longShare: 0.5 },
    { player: 'Bob', passes: 1, longPasses: 0, longShare: 0 }
  ]);
});
