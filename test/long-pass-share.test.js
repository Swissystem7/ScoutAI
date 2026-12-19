const test = require('node:test');
const assert = require('node:assert/strict');
const { longPassShare } = require('../src/lib/long-pass-share');

test('default threshold (30) identifies long passes', () => {
  const events = [
    { playerId: 1, type: 'Pass', length: 35 },
    { playerId: 1, type: 'Pass', length: 20 },
    { playerId: 2, type: 'Pass', length: 30 },
    { playerId: 2, type: 'Pass', length: 29 },
    { playerId: 3, type: 'Shot', length: 40 } // ignored
  ];
  const result = longPassShare(events);
  assert.deepStrictEqual(result, [
    { playerId: 1, passes: 2, longPasses: 1, longShare: 0.5 },
    { playerId: 2, passes: 2, longPasses: 1, longShare: 0.5 }
  ]);
});

test('custom threshold works', () => {
  const events = [
    { playerId: 1, type: 'Pass', length: 35 },
    { playerId: 1, type: 'Pass', length: 20 },
    { playerId: 2, type: 'Pass', length: 30 },
    { playerId: 2, type: 'Pass', length: 29 }
  ];
  const result = longPassShare(events, 40);
  assert.deepStrictEqual(result, [
    { playerId: 1, passes: 2, longPasses: 0, longShare: 0 },
    { playerId: 2, passes: 2, longPasses: 0, longShare: 0 }
  ]);
});

test('boundary length counts as long', () => {
  const events = [{ playerId: 1, type: 'Pass', length: 30 }];
  const result = longPassShare(events);
  assert.deepStrictEqual(result, [
    { playerId: 1, passes: 1, longPasses: 1, longShare: 1 }
  ]);
});

test('invalid lengths are ignored', () => {
  const events = [
    { playerId: 1, type: 'Pass', length: -5 },
    { playerId: 1, type: 'Pass', length: NaN },
    { playerId: 1, type: 'Pass', length: Infinity },
    { playerId: 1, type: 'Pass', length: 25 }
  ];
  const result = longPassShare(events);
  assert.deepStrictEqual(result, [
    { playerId: 1, passes: 1, longPasses: 0, longShare: 0 }
  ]);
});

test('share rounding to three decimals', () => {
  const events = [
    { playerId: 1, type: 'Pass', length: 40 },
    { playerId: 1, type: 'Pass', length: 20 },
    { playerId: 1, type: 'Pass', length: 25 }
  ];
  const result = longPassShare(events);
  // 1 long out of 3 passes => 0.333..., rounded to 0.333
  assert.deepStrictEqual(result, [
    { playerId: 1, passes: 3, longPasses: 1, longShare: 0.333 }
  ]);
});

test('ordering by passes descending then playerId ascending', () => {
  const events = [
    { playerId: 5, type: 'Pass', length: 35 },
    { playerId: 5, type: 'Pass', length: 35 },
    { playerId: 5, type: 'Pass', length: 35 },
    { playerId: 5, type: 'Pass', length: 35 },
    { playerId: 5, type: 'Pass', length: 35 },
    { playerId: 2, type: 'Pass', length: 35 },
    { playerId: 2, type: 'Pass', length: 35 },
    { playerId: 2, type: 'Pass', length: 35 },
    { playerId: 2, type: 'Pass', length: 35 },
    { playerId: 2, type: 'Pass', length: 35 },
    { playerId: 1, type: 'Pass', length: 35 },
    { playerId: 1, type: 'Pass', length: 35 },
    { playerId: 1, type: 'Pass', length: 35 }
  ];
  const result = longPassShare(events);
  assert.deepStrictEqual(result.map(r => r.playerId), [2, 5, 1]);
});

test('non‑array input returns empty array', () => {
  assert.deepStrictEqual(longPassShare(null), []);
  assert.deepStrictEqual(longPassShare(undefined), []);
  assert.deepStrictEqual(longPassShare({}), []);
});

test('original events array is not mutated', () => {
  const events = [
    { playerId: 1, type: 'Pass', length: 35 },
    { playerId: 1, type: 'Pass', length: 20 }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  longPassShare(events);
  assert.deepStrictEqual(events, copy);
});
