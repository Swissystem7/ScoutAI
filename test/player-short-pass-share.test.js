'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { playerShortPassShare } = require('../src/lib/player-short-pass-share.js');

test('measures short pass share per player', () => {
  const events = [
    { player: 'Alice', type: 'pass', length: 10 },
    { player: 'Alice', type: 'pass', length: 20 },
    { player: 'Alice', type: 'pass', length: 5 },
    { player: 'Bob', type: 'pass', length: 30 },
    { player: 'Bob', type: 'pass', length: 40 }
  ];
  assert.deepEqual(playerShortPassShare(events), [
    { player: 'Alice', passes: 3, shortPasses: 2, shortShare: 0.667 },
    { player: 'Bob', passes: 2, shortPasses: 0, shortShare: 0 }
  ]);
});

test('boundary length 15 is short and 15.1 is not', () => {
  const events = [
    { player: 'Alice', type: 'pass', length: 15 },
    { player: 'Alice', type: 'pass', length: 15.1 },
    { player: 'Alice', type: 'pass', length: 0 }
  ];
  assert.deepEqual(playerShortPassShare(events), [
    { player: 'Alice', passes: 3, shortPasses: 2, shortShare: 0.667 }
  ]);
});

test('negative length is ignored', () => {
  const events = [
    { player: 'Alice', type: 'pass', length: -1 },
    { player: 'Alice', type: 'pass', length: 10 }
  ];
  assert.deepEqual(playerShortPassShare(events), [
    { player: 'Alice', passes: 1, shortPasses: 1, shortShare: 1 }
  ]);
});

test('non-pass types are ignored and pass is case-insensitive', () => {
  const events = [
    { player: 'Alice', type: 'shot', length: 5 },
    { player: 'Alice', type: 'PASS', length: 5 },
    { player: 'Alice', type: 'Pass', length: 20 },
    { player: 'Alice', type: 'pass', length: 10 }
  ];
  assert.deepEqual(playerShortPassShare(events), [
    { player: 'Alice', passes: 3, shortPasses: 2, shortShare: 0.667 }
  ]);
});

test('non-finite length is ignored', () => {
  const events = [
    { player: 'Alice', type: 'pass', length: Number.NaN },
    { player: 'Alice', type: 'pass', length: Number.POSITIVE_INFINITY },
    { player: 'Alice', type: 'pass', length: Number.NEGATIVE_INFINITY },
    { player: 'Alice', type: 'pass', length: '10' },
    { player: 'Alice', type: 'pass', length: 10 }
  ];
  assert.deepEqual(playerShortPassShare(events), [
    { player: 'Alice', passes: 1, shortPasses: 1, shortShare: 1 }
  ]);
});

test('numeric player is normalised to string', () => {
  const events = [
    { player: 7, type: 'pass', length: 10 },
    { player: '7', type: 'pass', length: 20 },
    { player: 7, type: 'pass', length: 5 }
  ];
  assert.deepEqual(playerShortPassShare(events), [{ player: '7', passes: 3, shortPasses: 2, shortShare: 0.667 }]);
});

test('null and non-object records are ignored', () => {
  const events = [
    null,
    undefined,
    'pass',
    42,
    true,
    { player: 'Alice', type: 'pass', length: 10 }
  ];
  assert.deepEqual(playerShortPassShare(events), [
    { player: 'Alice', passes: 1, shortPasses: 1, shortShare: 1 }
  ]);
});

test('player empty after trim is ignored', () => {
  const events = [
    { player: '', type: 'pass', length: 10 },
    { player: '   ', type: 'pass', length: 10 },
    { player: '  Alice  ', type: 'pass', length: 10 }
  ];
  assert.deepEqual(playerShortPassShare(events), [
    { player: 'Alice', passes: 1, shortPasses: 1, shortShare: 1 }
  ]);
});

test('orders by shortShare descending then player ascending on ties', () => {
  const events = [
    { player: 'Charlie', type: 'pass', length: 10 },
    { player: 'Charlie', type: 'pass', length: 20 },
    { player: 'Alice', type: 'pass', length: 10 },
    { player: 'Alice', type: 'pass', length: 20 },
    { player: 'Bob', type: 'pass', length: 10 },
    { player: 'Bob', type: 'pass', length: 10 }
  ];
  assert.deepEqual(playerShortPassShare(events), [
    { player: 'Bob', passes: 2, shortPasses: 2, shortShare: 1 },
    { player: 'Alice', passes: 2, shortPasses: 1, shortShare: 0.5 },
    { player: 'Charlie', passes: 2, shortPasses: 1, shortShare: 0.5 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerShortPassShare([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(playerShortPassShare(null), []);
  assert.deepEqual(playerShortPassShare(undefined), []);
  assert.deepEqual(playerShortPassShare({}), []);
  assert.deepEqual(playerShortPassShare('events'), []);
  assert.deepEqual(playerShortPassShare(42), []);
});

test('does not mutate input', () => {
  const events = [
    { player: 'Alice', type: 'pass', length: 10 },
    { player: 'Alice', type: 'pass', length: 20 }
  ];
  const snapshot = structuredClone(events);
  Object.freeze(events);
  for (const event of events) Object.freeze(event);
  assert.deepEqual(playerShortPassShare(events), [
    { player: 'Alice', passes: 2, shortPasses: 1, shortShare: 0.5 }
  ]);
  assert.deepEqual(events, snapshot);
});
