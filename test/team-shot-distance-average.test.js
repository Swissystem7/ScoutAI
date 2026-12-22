import test from 'node:test';
import assert from 'node:assert/strict';
import { teamShotDistanceAverage } from '../src/lib/team-shot-distance-average.js';

// Helper to deep‑compare arrays irrespective of order when needed.
function deepEqual(actual, expected) {
  assert.deepStrictEqual(actual, expected);
}

test('basic average calculation', () => {
  const events = [
    { team: 'A', type: 'shot', distance: 10 },
    { team: 'A', type: 'shot', distance: 20 },
    { team: 'B', type: 'shot', distance: 30 }
  ];
  const result = teamShotDistanceAverage(events);
  deepEqual(result, [
    { team: 'B', shots: 1, avgDistance: 30 },
    { team: 'A', shots: 2, avgDistance: 15 }
  ]);
});

test('rounds avgDistance to two decimals', () => {
  const events = [
    { team: 'C', type: 'shot', distance: 1.005 },
    { team: 'C', type: 'shot', distance: 1.015 }
  ];
  const result = teamShotDistanceAverage(events);
  deepEqual(result, [{ team: 'C', shots: 2, avgDistance: 1.01 }]);
});

test('ignores negative distances', () => {
  const events = [
    { team: 'D', type: 'shot', distance: -5 },
    { team: 'D', type: 'shot', distance: 10 }
  ];
  const result = teamShotDistanceAverage(events);
  deepEqual(result, [{ team: 'D', shots: 1, avgDistance: 10 }]);
});

test('ignores non‑shot types', () => {
  const events = [
    { team: 'E', type: 'pass', distance: 15 },
    { team: 'E', type: 'Shot', distance: 25 } // case‑insensitive match
  ];
  const result = teamShotDistanceAverage(events);
  deepEqual(result, [{ team: 'E', shots: 1, avgDistance: 25 }]);
});

test('ignores non‑finite distances', () => {
  const events = [
    { team: 'F', type: 'shot', distance: NaN },
    { team: 'F', type: 'shot', distance: Infinity },
    { team: 'F', type: 'shot', distance: 12 }
  ];
  const result = teamShotDistanceAverage(events);
  deepEqual(result, [{ team: 'F', shots: 1, avgDistance: 12 }]);
});

test('numeric team values are normalised to strings', () => {
  const events = [
    { team: 42, type: 'shot', distance: 8 },
    { team: '42', type: 'shot', distance: 12 }
  ];
  const result = teamShotDistanceAverage(events);
  deepEqual(result, [{ team: '42', shots: 2, avgDistance: 10 }]);
});

test('null and non‑object records are ignored', () => {
  const events = [
    null,
    123,
    { team: 'G', type: 'shot', distance: 7 }
  ];
  const result = teamShotDistanceAverage(events);
  deepEqual(result, [{ team: 'G', shots: 1, avgDistance: 7 }]);
});

test('records with empty team after trim are ignored', () => {
  const events = [
    { team: '   ', type: 'shot', distance: 5 },
    { team: '', type: 'shot', distance: 6 },
    { team: 'H', type: 'shot', distance: 9 }
  ];
  const result = teamShotDistanceAverage(events);
  deepEqual(result, [{ team: 'H', shots: 1, avgDistance: 9 }]);
});

test('sorting by avgDistance descending then team ascending', () => {
  const events = [
    { team: 'X', type: 'shot', distance: 10 },
    { team: 'Y', type: 'shot', distance: 20 },
    { team: 'Z', type: 'shot', distance: 20 }
  ];
  const result = teamShotDistanceAverage(events);
  deepEqual(result, [
    { team: 'Y', shots: 1, avgDistance: 20 },
    { team: 'Z', shots: 1, avgDistance: 20 },
    { team: 'X', shots: 1, avgDistance: 10 }
  ]);
});

test('empty array input returns empty array', () => {
  const result = teamShotDistanceAverage([]);
  deepEqual(result, []);
});

test('non‑array input returns empty array', () => {
  const result = teamShotDistanceAverage('not an array');
  deepEqual(result, []);
});

test('does not mutate the original events array', () => {
  const events = [
    { team: 'M', type: 'shot', distance: 5 }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamShotDistanceAverage(events);
  assert.deepStrictEqual(events, copy);
});
