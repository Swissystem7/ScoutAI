const assert = require('node:assert/strict');
const test = require('node:test');
const { playerShotDistanceAverage } = require('../src/lib/player-shot-distance-average.js');

test('playerShotDistanceAverage: average shot distance per player', () => {
  const events = [
    { player: 'A', type: 'shot', distance: 10 },
    { player: 'A', type: 'shot', distance: 20 },
    { player: 'B', type: 'shot', distance: 5 }
  ];
  assert.deepStrictEqual(playerShotDistanceAverage(events), [
    { player: 'A', shots: 2, avgDistance: 15 },
    { player: 'B', shots: 1, avgDistance: 5 }
  ]);
});

test('playerShotDistanceAverage: avgDistance rounded to 2 decimals', () => {
  const events = [
    { player: 'A', type: 'shot', distance: 1 },
    { player: 'A', type: 'shot', distance: 2 },
    { player: 'A', type: 'shot', distance: 2 }
  ];
  assert.deepStrictEqual(playerShotDistanceAverage(events), [{ player: 'A', shots: 3, avgDistance: 1.67 }]);
});

test('playerShotDistanceAverage: negative distance ignored', () => {
  const events = [
    { player: 'A', type: 'shot', distance: -5 },
    { player: 'A', type: 'shot', distance: 10 }
  ];
  assert.deepStrictEqual(playerShotDistanceAverage(events), [{ player: 'A', shots: 1, avgDistance: 10 }]);
});

test('playerShotDistanceAverage: non-shot types ignored and shot is case-insensitive', () => {
  const events = [
    { player: 'A', type: 'pass', distance: 100 },
    { player: 'A', type: 'Shot', distance: 20 },
    { player: 'A', type: 'SHOT', distance: 40 }
  ];
  assert.deepStrictEqual(playerShotDistanceAverage(events), [{ player: 'A', shots: 2, avgDistance: 30 }]);
});

test('playerShotDistanceAverage: non-finite distance ignored', () => {
  const events = [
    { player: 'A', type: 'shot', distance: Number.NaN },
    { player: 'A', type: 'shot', distance: Number.POSITIVE_INFINITY },
    { player: 'A', type: 'shot', distance: '10' },
    { player: 'A', type: 'shot', distance: 12 }
  ];
  assert.deepStrictEqual(playerShotDistanceAverage(events), [{ player: 'A', shots: 1, avgDistance: 12 }]);
});

test('playerShotDistanceAverage: numeric player normalised to string', () => {
  const events = [
    { player: 7, type: 'shot', distance: 10 },
    { player: '7', type: 'shot', distance: 20 },
    { player: 10.5, type: 'shot', distance: 30 }
  ];
  assert.deepStrictEqual(playerShotDistanceAverage(events), [
    { player: '10.5', shots: 1, avgDistance: 30 },
    { player: '7', shots: 2, avgDistance: 15 }
  ]);
});

test('playerShotDistanceAverage: null and non-object records ignored', () => {
  const events = [null, undefined, 'shot', 42, true, { player: 'A', type: 'shot', distance: 8 }];
  assert.deepStrictEqual(playerShotDistanceAverage(events), [{ player: 'A', shots: 1, avgDistance: 8 }]);
});

test('playerShotDistanceAverage: player empty after trim ignored', () => {
  const events = [
    { player: '', type: 'shot', distance: 10 },
    { player: '   ', type: 'shot', distance: 10 },
    { player: null, type: 'shot', distance: 10 },
    { player: Number.NaN, type: 'shot', distance: 10 },
    { player: '  B  ', type: 'shot', distance: 14 }
  ];
  assert.deepStrictEqual(playerShotDistanceAverage(events), [{ player: 'B', shots: 1, avgDistance: 14 }]);
});

test('playerShotDistanceAverage: ordering by avgDistance descending then player ascending on ties', () => {
  const events = [
    { player: 'B', type: 'shot', distance: 10 },
    { player: 'A', type: 'shot', distance: 10 },
    { player: 'C', type: 'shot', distance: 30 },
    { player: 'D', type: 'shot', distance: 5 }
  ];
  assert.deepStrictEqual(playerShotDistanceAverage(events), [
    { player: 'C', shots: 1, avgDistance: 30 },
    { player: 'A', shots: 1, avgDistance: 10 },
    { player: 'B', shots: 1, avgDistance: 10 },
    { player: 'D', shots: 1, avgDistance: 5 }
  ]);
});

test('playerShotDistanceAverage: zero distance is counted', () => {
  const events = [
    { player: 'A', type: 'shot', distance: 0 },
    { player: 'A', type: 'shot', distance: 10 }
  ];
  assert.deepStrictEqual(playerShotDistanceAverage(events), [{ player: 'A', shots: 2, avgDistance: 5 }]);
});

test('playerShotDistanceAverage: empty input returns empty array', () => {
  assert.deepStrictEqual(playerShotDistanceAverage([]), []);
});

test('playerShotDistanceAverage: non-array input returns empty array', () => {
  for (const input of [null, undefined, {}, 'events', 42, true]) {
    assert.deepStrictEqual(playerShotDistanceAverage(input), []);
  }
});

test('playerShotDistanceAverage: inputs not mutated', () => {
  const events = [
    { player: 'A', type: 'shot', distance: 10 },
    { player: 'B', type: 'shot', distance: 20 }
  ];
  const clone = JSON.parse(JSON.stringify(events));
  const result = playerShotDistanceAverage(events);
  assert.deepStrictEqual(events, clone);
  assert.notStrictEqual(result, events);
});
