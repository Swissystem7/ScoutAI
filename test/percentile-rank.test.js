const assert = require('node:assert/strict');
const test = require('node:test');
const { percentileRank, addPercentiles } = require('../src/lib/percentile-rank.js');

test('percentileRank: lowest and highest values', () => {
  const values = [1, 2, 3, 4, 5];
  assert.strictEqual(percentileRank(1, values), 10);
  assert.strictEqual(percentileRank(5, values), 90);
  assert.strictEqual(percentileRank(3, values), 50);
});

test('percentileRank: ties use the midpoint rule', () => {
  const values = [10, 10, 20];
  assert.strictEqual(percentileRank(10, values), 33.3);
  assert.strictEqual(percentileRank(20, values), 83.3);
});

test('percentileRank: non-numeric entries are ignored', () => {
  const values = [1, 'a', 2, null, 3, undefined, Number.NaN, '2'];
  assert.strictEqual(percentileRank(2, values), 50);
  assert.strictEqual(percentileRank(1, values), 16.7);
  assert.strictEqual(percentileRank(3, values), 83.3);
});

test('percentileRank: empty values return null', () => {
  assert.strictEqual(percentileRank(1, []), null);
  assert.strictEqual(percentileRank(1, ['a', null, undefined]), null);
  assert.strictEqual(percentileRank(1, null), null);
  assert.strictEqual(percentileRank(1, undefined), null);
});

test('percentileRank: non-numeric value returns null', () => {
  assert.strictEqual(percentileRank('x', [1, 2, 3]), null);
  assert.strictEqual(percentileRank(null, [1, 2, 3]), null);
  assert.strictEqual(percentileRank(undefined, [1, 2, 3]), null);
  assert.strictEqual(percentileRank(Number.NaN, [1, 2, 3]), null);
  assert.strictEqual(percentileRank(Number.POSITIVE_INFINITY, [1, 2, 3]), null);
});

test('percentileRank: lowerIsBetter inverts the result', () => {
  const values = [1, 2, 3];
  assert.strictEqual(percentileRank(1, values), 16.7);
  assert.strictEqual(percentileRank(1, values, { lowerIsBetter: true }), 83.3);
  assert.strictEqual(percentileRank(3, values, { lowerIsBetter: true }), 16.7);
  assert.strictEqual(percentileRank(2, values, { lowerIsBetter: true }), 50);
});

test('percentileRank: decimals option controls rounding', () => {
  const values = [1, 2, 3];
  assert.strictEqual(percentileRank(1, values, { decimals: 0 }), 17);
  assert.strictEqual(percentileRank(1, values, { decimals: 2 }), 16.67);
  assert.strictEqual(percentileRank(1, values, { decimals: 2, lowerIsBetter: true }), 83.33);
});

test('addPercentiles: adds percentile fields', () => {
  const players = [
    { name: 'A', xg: 0.1 },
    { name: 'B', xg: 0.5 },
    { name: 'C', xg: 0.3 }
  ];
  const result = addPercentiles(players, [{ field: 'xg' }]);
  assert.deepStrictEqual(result, [
    { name: 'A', xg: 0.1, xgPercentile: 16.7 },
    { name: 'B', xg: 0.5, xgPercentile: 83.3 },
    { name: 'C', xg: 0.3, xgPercentile: 50 }
  ]);
});

test('addPercentiles: respects groupBy position', () => {
  const players = [
    { name: 'A', position: 'FWD', xg: 0.2 },
    { name: 'B', position: 'FWD', xg: 0.8 },
    { name: 'C', position: 'DEF', xg: 0.1 },
    { name: 'D', position: 'DEF', xg: 0.4 }
  ];
  const result = addPercentiles(players, [{ field: 'xg' }], { groupBy: 'position' });
  assert.deepStrictEqual(result, [
    { name: 'A', position: 'FWD', xg: 0.2, xgPercentile: 25 },
    { name: 'B', position: 'FWD', xg: 0.8, xgPercentile: 75 },
    { name: 'C', position: 'DEF', xg: 0.1, xgPercentile: 25 },
    { name: 'D', position: 'DEF', xg: 0.4, xgPercentile: 75 }
  ]);
});

test('addPercentiles: missing values yield null percentiles', () => {
  const players = [{ name: 'A', xg: 0.2 }, { name: 'B' }, { name: 'C', xg: 'high' }];
  const result = addPercentiles(players, [{ field: 'xg' }]);
  assert.strictEqual(result[0].xgPercentile, 50);
  assert.strictEqual(result[1].xgPercentile, null);
  assert.strictEqual(result[2].xgPercentile, null);
});

test('addPercentiles: per-metric lowerIsBetter', () => {
  const players = [
    { name: 'A', xg: 0.1, fouls: 10 },
    { name: 'B', xg: 0.3, fouls: 2 },
    { name: 'C', xg: 0.5, fouls: 6 }
  ];
  const result = addPercentiles(players, [{ field: 'xg' }, { field: 'fouls', lowerIsBetter: true }]);
  assert.deepStrictEqual(
    result.map((player) => [player.xgPercentile, player.foulsPercentile]),
    [
      [16.7, 16.7],
      [50, 83.3],
      [83.3, 50]
    ]
  );
});

test('addPercentiles: does not mutate inputs (purity)', () => {
  const players = [
    { name: 'A', xg: 0.1 },
    { name: 'B', xg: 0.5 }
  ];
  const metrics = [{ field: 'xg' }];
  const result = addPercentiles(players, metrics);
  assert.deepStrictEqual(players, [
    { name: 'A', xg: 0.1 },
    { name: 'B', xg: 0.5 }
  ]);
  assert.deepStrictEqual(metrics, [{ field: 'xg' }]);
  assert.notStrictEqual(result, players);
  assert.notStrictEqual(result[0], players[0]);
  assert.strictEqual(Object.hasOwn(players[0], 'xgPercentile'), false);
  const values = [3, 1, 2];
  percentileRank(2, values);
  assert.deepStrictEqual(values, [3, 1, 2]);
});

test('addPercentiles: non-array input returns empty array', () => {
  assert.deepStrictEqual(addPercentiles(null, [{ field: 'xg' }]), []);
  assert.deepStrictEqual(addPercentiles(undefined, [{ field: 'xg' }]), []);
  assert.deepStrictEqual(addPercentiles('players', [{ field: 'xg' }]), []);
  assert.deepStrictEqual(addPercentiles([], null), []);
  assert.deepStrictEqual(addPercentiles([{ name: 'A', xg: 0.1 }], null), []);
});
