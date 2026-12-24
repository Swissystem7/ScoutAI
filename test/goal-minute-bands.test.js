import test from 'node:test';
import assert from 'node:assert/strict';
import { goalMinuteBands } from '../src/lib/goal-minute-bands.js';

// Helper to build a minimal event object.
function shot(minute, outcome = 'Goal') {
  return { type: 'Shot', outcome, minute };
}

test('returns all six bands in correct order', (t) => {
  const res = goalMinuteBands([]);
  const expectedBands = ['0-14', '15-29', '30-44', '45-59', '60-74', '75+'];
  assert.deepEqual(
    res.map((b) => b.band),
    expectedBands
  );
  assert.deepEqual(
    res.map((b) => b.goals),
    [0, 0, 0, 0, 0, 0]
  );
});

test('empty and non‑array inputs produce zeroed bands', (t) => {
  assert.deepEqual(
    goalMinuteBands([]).map((b) => b.goals),
    [0, 0, 0, 0, 0, 0]
  );
  assert.deepEqual(
    goalMinuteBands(null).map((b) => b.goals),
    [0, 0, 0, 0, 0, 0]
  );
  assert.deepEqual(
    goalMinuteBands({}).map((b) => b.goals),
    [0, 0, 0, 0, 0, 0]
  );
});

test('band boundaries are respected', (t) => {
  const events = [
    shot(0), // 0‑14
    shot(14), // 0‑14
    shot(15), // 15‑29
    shot(29), // 15‑29
    shot(30), // 30‑44
    shot(44), // 30‑44
    shot(45), // 45‑59
    shot(59), // 45‑59
    shot(60), // 60‑74
    shot(74), // 60‑74
    shot(75), // 75+
    shot(99) // 75+
  ];
  const res = goalMinuteBands(events);
  const counts = res.map((b) => b.goals);
  assert.deepEqual(counts, [2, 2, 2, 2, 2, 2]);
});

test('non‑goal shots are ignored', (t) => {
  const events = [
    shot(10, 'Saved'), // not a goal
    { type: 'Pass', outcome: 'Goal', minute: 10 }, // wrong type
    shot(20) // valid goal
  ];
  const res = goalMinuteBands(events);
  const counts = res.map((b) => b.goals);
  // Only the valid goal falls into the 15‑29 band.
  assert.deepEqual(counts, [0, 1, 0, 0, 0, 0]);
});

test('invalid minute values are ignored', (t) => {
  const events = [
    shot(undefined), // undefined minute
    shot(-5), // negative minute
    shot(NaN), // NaN
    shot(Infinity), // Infinity
    shot(10) // valid
  ];
  const res = goalMinuteBands(events);
  const counts = res.map((b) => b.goals);
  // Only the valid minute (10) counts in the first band.
  assert.deepEqual(counts, [1, 0, 0, 0, 0, 0]);
});

test('input array is not mutated', (t) => {
  const original = [shot(10), shot(20)];
  const copy = JSON.parse(JSON.stringify(original));
  goalMinuteBands(original);
  assert.deepEqual(original, copy);
});
