const assert = require('node:assert/strict');
const test = require('node:test');
const { playerPassLengthAverage } = require('../src/lib/player-pass-length-average');

test('returns empty array for non‑array input', () => {
  assert.deepStrictEqual(playerPassLengthAverage(null), []);
  assert.deepStrictEqual(playerPassLengthAverage(undefined), []);
  assert.deepStrictEqual(playerPassLengthAverage({}), []);
});

test('ignores non‑Pass events and missing fields', () => {
  const events = [
    { playerId: 1, type: 'Shot', length: 10 },
    { playerId: 2, type: 'Pass' },                     // missing length
    { type: 'Pass', length: 5 },                       // missing playerId
    { playerId: 3, type: 'Pass', length: -2 },         // negative length
    { playerId: 4, type: 'Pass', length: NaN }         // NaN length
  ];
  assert.deepStrictEqual(playerPassLengthAverage(events), []);
});

test('calculates average length per player with rounding', () => {
  const events = [
    { playerId: 'a', type: 'Pass', length: 1.234 },
    { playerId: 'a', type: 'Pass', length: 2.345 },
    { playerId: 'b', type: 'Pass', length: 5 },
    { playerId: 'b', type: 'Pass', length: 5 }
  ];
  const expected = [
    { playerId: 'b', passes: 2, averageLength: 5 },
    { playerId: 'a', passes: 2, averageLength: 1.79 } // (1.234+2.345)/2 = 1.7895 → 1.79
  ];
  assert.deepStrictEqual(playerPassLengthAverage(events), expected);
});

test('includes zero‑length passes', () => {
  const events = [
    { playerId: 1, type: 'Pass', length: 0 },
    { playerId: 1, type: 'Pass', length: 10 }
  ];
  const expected = [
    { playerId: 1, passes: 2, averageLength: 5 }
  ];
  assert.deepStrictEqual(playerPassLengthAverage(events), expected);
});

test('sorts by average descending then playerId ascending', () => {
  const events = [
    { playerId: 2, type: 'Pass', length: 10 },
    { playerId: 1, type: 'Pass', length: 10 },
    { playerId: 2, type: 'Pass', length: 20 },
    { playerId: 1, type: 'Pass', length: 30 }
  ];
  // player 1 avg = 20, player 2 avg = 15
  const expected = [
    { playerId: 1, passes: 2, averageLength: 20 },
    { playerId: 2, passes: 2, averageLength: 15 }
  ];
  assert.deepStrictEqual(playerPassLengthAverage(events), expected);
});

test('handles ties on averageLength by playerId ascending', () => {
  const events = [
    { playerId: 5, type: 'Pass', length: 10 },
    { playerId: 3, type: 'Pass', length: 10 }
  ];
  const expected = [
    { playerId: 3, passes: 1, averageLength: 10 },
    { playerId: 5, passes: 1, averageLength: 10 }
  ];
  assert.deepStrictEqual(playerPassLengthAverage(events), expected);
});
