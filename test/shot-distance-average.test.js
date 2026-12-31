const assert = require('node:assert/strict');
const test = require('node:test');
const SDA = require('../src/lib/shot-distance-average.js');

test('distance to default goal [120, 40]', () => {
  const events = [{ playerId: 1, type: 'Shot', location: [100, 40] }];
  const result = SDA.shotDistanceAverage(events);
  assert.deepEqual(result, [{ playerId: 1, shots: 1, averageDistance: 20 }]);
});

test('custom goal coordinates', () => {
  const events = [{ playerId: 1, type: 'Shot', location: [80, 40] }];
  const result = SDA.shotDistanceAverage(events, [100, 40]);
  assert.deepEqual(result, [{ playerId: 1, shots: 1, averageDistance: 20 }]);
});

test('average rounding to two decimal places', () => {
  const events = [
    { playerId: 1, type: 'Shot', location: [110, 40] },
    { playerId: 1, type: 'Shot', location: [113, 40] }
  ];
  const result = SDA.shotDistanceAverage(events);
  assert.deepEqual(result, [{ playerId: 1, shots: 2, averageDistance: 8.5 }]);

  const events2 = [
    { playerId: 2, type: 'Shot', location: [120, 41] },
    { playerId: 2, type: 'Shot', location: [120, 42] },
    { playerId: 2, type: 'Shot', location: [120, 44] }
  ];
  const result2 = SDA.shotDistanceAverage(events2);
  assert.deepEqual(result2, [{ playerId: 2, shots: 3, averageDistance: 2.33 }]);
});

test('several players sorted by playerId ascending', () => {
  const events = [
    { playerId: 10, type: 'Shot', location: [100, 40] },
    { playerId: 3, type: 'Shot', location: [110, 40] },
    { playerId: 7, type: 'Shot', location: [105, 40] }
  ];
  const result = SDA.shotDistanceAverage(events);
  assert.deepEqual(
    result.map((r) => r.playerId),
    [3, 7, 10]
  );
});

test('invalid location ignored', () => {
  const events = [
    { playerId: 1, type: 'Shot', location: null },
    { playerId: 1, type: 'Shot', location: '100,40' },
    { playerId: 1, type: 'Shot', location: [100] },
    { playerId: 1, type: 'Shot', location: [100, '40'] },
    { playerId: 1, type: 'Shot', location: [NaN, 40] },
    { playerId: 1, type: 'Shot', location: [100, Infinity] },
    { playerId: 1, type: 'Shot', location: [100, 40] }
  ];
  const result = SDA.shotDistanceAverage(events);
  assert.deepEqual(result, [{ playerId: 1, shots: 1, averageDistance: 20 }]);
});

test('non-shot ignored', () => {
  const events = [
    { playerId: 1, type: 'Pass', location: [100, 40] },
    { playerId: 1, type: { name: 'Pass' }, location: [100, 40] },
    { playerId: 1, type: 'Shot', location: [100, 40] }
  ];
  const result = SDA.shotDistanceAverage(events);
  assert.deepEqual(result, [{ playerId: 1, shots: 1, averageDistance: 20 }]);
});

test('non-array input returns empty array', () => {
  for (const input of [null, undefined, {}, 'string', 123, true]) {
    assert.deepEqual(SDA.shotDistanceAverage(input), []);
  }
});

test('inputs not mutated', () => {
  const events = [{ playerId: 1, type: 'Shot', location: [100, 40] }];
  const clone = JSON.parse(JSON.stringify(events));
  SDA.shotDistanceAverage(events);
  assert.deepEqual(events, clone);
});
