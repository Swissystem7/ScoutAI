const assert = require('node:assert/strict');
const test = require('node:test');
const { progressivePasses } = require('../src/lib/progressive-passes.js');

test('counts a completed pass meeting the default gain threshold as progressive', () => {
  const result = progressivePasses([
    { player: 'Alice', type: 'pass', startX: 30, endX: 45, completed: true },
    { player: 'Alice', type: 'shot', startX: 100, endX: 120, completed: true }
  ]);
  assert.deepEqual(result, [{ player: 'Alice', passes: 1, progressive: 1, share: 1 }]);
});

test('does not count a completed pass with gain below threshold as progressive', () => {
  const result = progressivePasses([
    { player: 'Alice', type: 'pass', startX: 40, endX: 49.9, completed: true },
    { player: 'Alice', type: 'pass', startX: 60, endX: 50, completed: true }
  ]);
  assert.deepEqual(result, [{ player: 'Alice', passes: 2, progressive: 0, share: 0 }]);
});

test('counts an incomplete pass in passes but not as progressive', () => {
  const result = progressivePasses([
    { player: 'Bob', type: 'pass', startX: 20, endX: 50, completed: false },
    { player: 'Bob', type: 'pass', startX: 20, endX: 50, completed: true }
  ]);
  assert.deepEqual(result, [{ player: 'Bob', passes: 2, progressive: 1, share: 0.5 }]);
});

test('counts a completed pass with gain equal to the exact threshold as progressive', () => {
  const result = progressivePasses([
    { player: 'Dana', type: 'pass', startX: 0, endX: 10, completed: true },
    { player: 'Dana', type: 'pass', startX: 110, endX: 120, completed: true }
  ]);
  assert.deepEqual(result, [{ player: 'Dana', passes: 2, progressive: 2, share: 1 }]);
});

test('ignores passes with out-of-range, non-finite, or missing coordinates and invalid players', () => {
  const result = progressivePasses([
    null,
    'bad',
    { player: 'Eva', type: 'pass', startX: -0.1, endX: 20, completed: true },
    { player: 'Eva', type: 'pass', startX: 100, endX: 120.1, completed: true },
    { player: 'Eva', type: 'pass', startX: Number.NaN, endX: 50, completed: true },
    { player: 'Eva', type: 'pass', startX: 10, endX: Number.POSITIVE_INFINITY, completed: true },
    { player: 'Eva', type: 'pass', startX: '10', endX: 30, completed: true },
    { player: '', type: 'pass', startX: 10, endX: 30, completed: true },
    { player: '   ', type: 'pass', startX: 10, endX: 30, completed: true },
    { player: null, type: 'pass', startX: 10, endX: 30, completed: true },
    { player: 'Eva', type: 'pass', startX: 20, endX: 35, completed: true }
  ]);
  assert.deepEqual(result, [{ player: 'Eva', passes: 1, progressive: 1, share: 1 }]);
});

test('respects custom finite minGain and falls back to default for non-finite opts.minGain', () => {
  const events = [
    { player: 'Gil', type: 'pass', startX: 30, endX: 45, completed: true },
    { player: 'Gil', type: 'pass', startX: 30, endX: 50, completed: true }
  ];
  assert.deepEqual(progressivePasses(events, { minGain: 20 }), [
    { player: 'Gil', passes: 2, progressive: 1, share: 0.5 }
  ]);
  assert.deepEqual(progressivePasses(events, { minGain: Number.NaN }), [
    { player: 'Gil', passes: 2, progressive: 2, share: 1 }
  ]);
});

test('rounds per-player progressive share to 3 decimals', () => {
  const result = progressivePasses([
    { player: 'Lior', type: 'pass', startX: 20, endX: 35, completed: true },
    { player: 'Lior', type: 'pass', startX: 20, endX: 25, completed: true },
    { player: 'Lior', type: 'pass', startX: 20, endX: 25, completed: true },
    { player: 'Maya', type: 'pass', startX: 20, endX: 35, completed: true },
    { player: 'Maya', type: 'pass', startX: 20, endX: 35, completed: true },
    { player: 'Maya', type: 'pass', startX: 20, endX: 25, completed: true }
  ]);
  assert.deepEqual(result, [
    { player: 'Maya', passes: 3, progressive: 2, share: 0.667 },
    { player: 'Lior', passes: 3, progressive: 1, share: 0.333 }
  ]);
});

test('sorts results by progressive descending and breaks ties by player ascending', () => {
  const result = progressivePasses([
    { player: 'Zoe', type: 'pass', startX: 10, endX: 25, completed: true },
    { player: 'Anna', type: 'pass', startX: 10, endX: 25, completed: true },
    { player: 'Ben', type: 'pass', startX: 10, endX: 25, completed: true },
    { player: 'Ben', type: 'pass', startX: 30, endX: 45, completed: true },
    { player: 'Carl', type: 'pass', startX: 10, endX: 15, completed: true }
  ]);
  assert.deepEqual(
    result.map((r) => [r.player, r.progressive]),
    [
      ['Ben', 2],
      ['Anna', 1],
      ['Zoe', 1],
      ['Carl', 0]
    ]
  );
});

test('returns an empty array for empty and non-array inputs', () => {
  for (const input of [[], undefined, null, {}, 'passes', 123, true]) {
    assert.deepEqual(progressivePasses(input), []);
  }
});

test('does not mutate input events array or opts object', () => {
  const events = [
    { player: 'Noa', type: 'pass', startX: 20, endX: 35, completed: true },
    { player: 'Omer', type: 'pass', startX: 50, endX: 55, completed: false }
  ];
  const opts = { minGain: 12 };
  const eventsSnapshot = structuredClone(events);
  const optsSnapshot = structuredClone(opts);

  progressivePasses(events, opts);

  assert.deepEqual(events, eventsSnapshot);
  assert.deepEqual(opts, optsSnapshot);
});
