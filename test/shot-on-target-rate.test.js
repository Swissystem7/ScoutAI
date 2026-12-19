const test = require('node:test');
const assert = require('node:assert/strict');
const { shotOnTargetRate } = require('../src/lib/shot-on-target-rate');

test('basic on‑target counting (Goal and Saved)', () => {
  const events = [
    { playerId: 1, type: 'Shot', outcome: 'Goal' },
    { playerId: 1, type: 'Shot', outcome: 'Saved' }
  ];
  const res = shotOnTargetRate(events);
  assert.deepStrictEqual(res, [
    { playerId: 1, shots: 2, onTarget: 2, rate: 1 }
  ]);
});

test('off‑target shots are counted but not on‑target', () => {
  const events = [
    { playerId: 2, type: 'Shot', outcome: 'Off Target' },
    { playerId: 2, type: 'Shot', outcome: 'Goal' }
  ];
  const res = shotOnTargetRate(events);
  assert.deepStrictEqual(res, [
    { playerId: 2, shots: 2, onTarget: 1, rate: 0.5 }
  ]);
});

test('non‑shot events are ignored', () => {
  const events = [
    { playerId: 3, type: 'Pass', outcome: 'Goal' },
    { playerId: 3, type: 'Shot', outcome: 'Saved' }
  ];
  const res = shotOnTargetRate(events);
  assert.deepStrictEqual(res, [
    { playerId: 3, shots: 1, onTarget: 1, rate: 1 }
  ]);
});

test('rate rounding to three decimals', () => {
  const events = [
    { playerId: 4, type: 'Shot', outcome: 'Goal' },
    { playerId: 4, type: 'Shot', outcome: 'Off Target' },
    { playerId: 4, type: 'Shot', outcome: 'Off Target' }
  ];
  const res = shotOnTargetRate(events);
  // 1 on‑target / 3 shots = 0.33333… rounded to 0.333
  assert.deepStrictEqual(res, [
    { playerId: 4, shots: 3, onTarget: 1, rate: 0.333 }
  ]);
});

test('sorting by shots descending then playerId ascending', () => {
  const events = [
    { playerId: 5, type: 'Shot', outcome: 'Goal' },
    { playerId: 6, type: 'Shot', outcome: 'Goal' },
    { playerId: 6, type: 'Shot', outcome: 'Saved' },
    { playerId: 5, type: 'Shot', outcome: 'Off Target' },
    { playerId: 7, type: 'Shot', outcome: 'Goal' }
  ];
  const res = shotOnTargetRate(events);
  // player 6 has 2 shots, player 5 has 2 shots, player 7 has 1 shot.
  // playerId 5 < 6, so 5 comes before 6 when shots tie.
  assert.deepStrictEqual(res, [
    { playerId: 5, shots: 2, onTarget: 1, rate: 0.5 },
    { playerId: 6, shots: 2, onTarget: 2, rate: 1 },
    { playerId: 7, shots: 1, onTarget: 1, rate: 1 }
  ]);
});

test('non‑array input returns empty array', () => {
  assert.deepStrictEqual(shotOnTargetRate(null), []);
  assert.deepStrictEqual(shotOnTargetRate(undefined), []);
  assert.deepStrictEqual(shotOnTargetRate({}), []);
});

test('function does not mutate the input array', () => {
  const events = [
    { playerId: 8, type: 'Shot', outcome: 'Goal' },
    { playerId: 8, type: 'Shot', outcome: 'Saved' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  shotOnTargetRate(events);
  assert.deepStrictEqual(events, copy);
});
