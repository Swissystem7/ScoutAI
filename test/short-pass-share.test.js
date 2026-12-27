const assert = require('node:assert/strict');
const test = require('node:test');
const { shortPassShare } = require('../src/lib/short-pass-share.js');

test('short passes by default threshold (<= 15)', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', length: 10 },
    { playerId: 'p1', type: 'Pass', length: 20 },
    { playerId: 'p2', type: 'Pass', length: 15 }
  ];
  const result = shortPassShare(events);
  assert.deepEqual(result, [
    { playerId: 'p1', passes: 2, shortPasses: 1, shortShare: 0.5 },
    { playerId: 'p2', passes: 1, shortPasses: 1, shortShare: 1 }
  ]);
});

test('custom threshold (maxLength)', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', length: 12 },
    { playerId: 'p1', type: 'Pass', length: 18 }
  ];
  const result1 = shortPassShare(events, 10);
  assert.deepEqual(result1, [{ playerId: 'p1', passes: 2, shortPasses: 0, shortShare: 0 }]);

  const result2 = shortPassShare(events, 20);
  assert.deepEqual(result2, [{ playerId: 'p1', passes: 2, shortPasses: 2, shortShare: 1 }]);
});

test('boundary counts as short', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', length: 15 },
    { playerId: 'p1', type: 'Pass', length: 15.001 }
  ];
  const result = shortPassShare(events, 15);
  assert.deepEqual(result, [{ playerId: 'p1', passes: 2, shortPasses: 1, shortShare: 0.5 }]);
});

test('invalid length or type or playerId ignored', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', length: 10 },
    { playerId: 'p1', type: 'Pass', length: -1 },
    { playerId: 'p1', type: 'Pass', length: Number.NaN },
    { playerId: 'p1', type: 'Pass', length: Number.POSITIVE_INFINITY },
    { playerId: 'p1', type: 'Pass', length: '10' },
    { playerId: 'p1', type: 'Shot', length: 5 },
    { playerId: '', type: 'Pass', length: 5 },
    { playerId: null, type: 'Pass', length: 5 },
    { playerId: undefined, type: 'Pass', length: 5 },
    null,
    'not an object'
  ];
  const result = shortPassShare(events);
  assert.deepEqual(result, [{ playerId: 'p1', passes: 1, shortPasses: 1, shortShare: 1 }]);
});

test('share rounding to 3 decimals', () => {
  const events = [
    { playerId: 'p1', type: 'Pass', length: 5 },
    { playerId: 'p1', type: 'Pass', length: 20 },
    { playerId: 'p1', type: 'Pass', length: 20 }
  ];
  const result = shortPassShare(events);
  assert.deepEqual(result, [{ playerId: 'p1', passes: 3, shortPasses: 1, shortShare: 0.333 }]);
});

test('ordering and ties (passes descending then playerId ascending)', () => {
  const events = [
    { playerId: 'b', type: 'Pass', length: 5 },
    { playerId: 'a', type: 'Pass', length: 5 },
    { playerId: 'a', type: 'Pass', length: 5 },
    { playerId: 'c', type: 'Pass', length: 5 },
    { playerId: 'c', type: 'Pass', length: 5 }
  ];
  const result = shortPassShare(events);
  assert.deepEqual(
    result.map((r) => [r.playerId, r.passes]),
    [
      ['a', 2],
      ['c', 2],
      ['b', 1]
    ]
  );
});

test('non-array input returns empty array', () => {
  for (const input of [undefined, null, {}, 123, 'string', true]) {
    assert.deepEqual(shortPassShare(input), []);
  }
});

test('inputs not mutated', () => {
  const events = [{ playerId: 'p1', type: 'Pass', length: 10 }];
  const eventsSnapshot = structuredClone(events);
  shortPassShare(events, 10);
  assert.deepEqual(events, eventsSnapshot);
});
