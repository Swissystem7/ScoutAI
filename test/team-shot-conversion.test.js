import assert from 'node:assert/strict';
import test from 'node:test';
import { teamShotConversion } from '../src/lib/team-shot-conversion.js';

test('basic counting of shots and goals per team', () => {
  const events = [
    { team: 'A', type: 'Shot', outcome: 'Goal' },
    { team: 'A', type: 'Shot', outcome: 'Miss' },
    { team: 'B', type: 'Shot', outcome: 'Goal' },
    { team: 'B', type: 'Shot', outcome: 'Goal' }
  ];
  const res = teamShotConversion(events);
  assert.deepEqual(res, [
    { team: 'B', shots: 2, goals: 2, conversion: 1.0 },
    { team: 'A', shots: 2, goals: 1, conversion: 0.5 }
  ]);
});

test('non‑goal shots are counted only as shots', () => {
  const events = [
    { team: 'C', type: 'Shot', outcome: 'Saved' },
    { team: 'C', type: 'Shot', outcome: 'saved' }
  ];
  const res = teamShotConversion(events);
  assert.deepEqual(res, [
    { team: 'C', shots: 2, goals: 0, conversion: 0 }
  ]);
});

test('type and outcome are case‑insensitive', () => {
  const events = [
    { team: 'D', type: 'sHoT', outcome: 'GoAl' },
    { team: 'D', type: 'SHOT', outcome: 'miss' }
  ];
  const res = teamShotConversion(events);
  assert.deepEqual(res, [
    { team: 'D', shots: 2, goals: 1, conversion: 0.5 }
  ]);
});

test('events of other types are ignored', () => {
  const events = [
    { team: 'E', type: 'Pass', outcome: 'Goal' },
    { team: 'E', type: 'Foul', outcome: 'Goal' }
  ];
  const res = teamShotConversion(events);
  assert.deepEqual(res, []);
});

test('events missing a valid team are ignored', () => {
  const events = [
    { team: '', type: 'Shot', outcome: 'Goal' },
    { type: 'Shot', outcome: 'Goal' }
  ];
  const res = teamShotConversion(events);
  assert.deepEqual(res, []);
});

test('conversion is rounded to three decimals', () => {
  const events = [
    { team: 'F', type: 'Shot', outcome: 'Goal' },
    { team: 'F', type: 'Shot', outcome: 'Miss' },
    { team: 'F', type: 'Shot', outcome: 'Miss' }
  ];
  const res = teamShotConversion(events);
  // 1 goal / 3 shots = 0.333333… → 0.333
  assert.deepEqual(res, [
    { team: 'F', shots: 3, goals: 1, conversion: 0.333 }
  ]);
});

test('sorting by conversion descending then team name ascending', () => {
  const events = [
    { team: 'Z', type: 'Shot', outcome: 'Goal' },
    { team: 'Y', type: 'Shot', outcome: 'Goal' },
    { team: 'Y', type: 'Shot', outcome: 'Miss' },
    { team: 'X', type: 'Shot', outcome: 'Goal' },
    { team: 'X', type: 'Shot', outcome: 'Miss' },
    { team: 'X', type: 'Shot', outcome: 'Miss' }
  ];
  const res = teamShotConversion(events);
  // Z: 1/1 = 1.0, Y: 1/2 = 0.5, X: 1/3 ≈ 0.333
  assert.deepEqual(res, [
    { team: 'Z', shots: 1, goals: 1, conversion: 1.0 },
    { team: 'Y', shots: 2, goals: 1, conversion: 0.5 },
    { team: 'X', shots: 3, goals: 1, conversion: 0.333 }
  ]);
});

test('empty array input returns empty array', () => {
  const res = teamShotConversion([]);
  assert.deepEqual(res, []);
});

test('non‑array input returns empty array', () => {
  const res = teamShotConversion(null);
  assert.deepEqual(res, []);
});

test('input array is not mutated', () => {
  const events = [
    { team: 'G', type: 'Shot', outcome: 'Goal' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamShotConversion(events);
  assert.deepEqual(events, copy);
});
