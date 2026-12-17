const test = require('node:test');
const assert = require('node:assert/strict');
const { assistCounts } = require('../src/lib/assist-counts');

// 1. Basic counting of goal assists and shot assists
test('counts goal and shot assists per player', () => {
  const events = [
    { type: 'Pass', playerId: 1, goalAssist: true },
    { type: 'Pass', playerId: 2, shotAssist: true },
    { type: 'Pass', playerId: 1, shotAssist: true }
  ];
  const result = assistCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 1, assists: 1, shotAssists: 1 },
    { playerId: 2, assists: 0, shotAssists: 1 }
  ]);
});

// 2. Multiple events for the same player are summed
test('sums multiple assists for the same player', () => {
  const events = [
    { type: 'Pass', playerId: 5, goalAssist: true },
    { type: 'Pass', playerId: 5, goalAssist: true },
    { type: 'Pass', playerId: 5, shotAssist: true }
  ];
  const result = assistCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 5, assists: 2, shotAssists: 1 }
  ]);
});

// 3. Players without any assist flags are excluded
test('excludes players with no assists', () => {
  const events = [
    { type: 'Pass', playerId: 3 },
    { type: 'Pass', playerId: 4, goalAssist: false, shotAssist: false }
  ];
  const result = assistCounts(events);
  assert.deepStrictEqual(result, []);
});

// 4. Non‑Pass events are ignored
test('ignores non‑Pass events', () => {
  const events = [
    { type: 'Shot', playerId: 1, goalAssist: true },
    { type: 'Pass', playerId: 2, goalAssist: true }
  ];
  const result = assistCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 2, assists: 1, shotAssists: 0 }
  ]);
});

// 5. Sorting: assists desc, then shotAssists desc, then playerId asc
test('sorts correctly by assists, shotAssists, then playerId', () => {
  const events = [
    { type: 'Pass', playerId: 10, goalAssist: true },   // 1 assist
    { type: 'Pass', playerId: 20, goalAssist: true },   // 1 assist
    { type: 'Pass', playerId: 20, shotAssist: true },   // 1 shot assist
    { type: 'Pass', playerId: 30, goalAssist: true },   // 1 assist
    { type: 'Pass', playerId: 30, goalAssist: true }    // 2 assists total
  ];
  const result = assistCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 30, assists: 2, shotAssists: 0 }, // most assists
    { playerId: 20, assists: 1, shotAssists: 1 }, // tie on assists, more shotAssists
    { playerId: 10, assists: 1, shotAssists: 0 }  // same assists, fewer shotAssists
  ]);
});

// 6. Tie‑break by playerId when assists and shotAssists are equal
test('breaks ties by playerId ascending', () => {
  const events = [
    { type: 'Pass', playerId: 7, goalAssist: true },
    { type: 'Pass', playerId: 8, goalAssist: true }
  ];
  const result = assistCounts(events);
  assert.deepStrictEqual(result, [
    { playerId: 7, assists: 1, shotAssists: 0 },
    { playerId: 8, assists: 1, shotAssists: 0 }
  ]);
});

// 7. Non‑array input returns an empty array
test('returns [] for non‑array input', () => {
  assert.deepStrictEqual(assistCounts(null), []);
  assert.deepStrictEqual(assistCounts(undefined), []);
  assert.deepStrictEqual(assistCounts({}), []);
});

// 8. Function does not mutate the original input array
test('does not mutate the input events array', () => {
  const events = [
    { type: 'Pass', playerId: 1, goalAssist: true },
    { type: 'Pass', playerId: 2, shotAssist: true }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  assistCounts(events);
  assert.deepStrictEqual(events, copy);
});
