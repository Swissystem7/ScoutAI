const assert = require('node:assert/strict');
const test = require('node:test');
const { shotPeriodCounts } = require('../src/lib/shot-period-counts.js');

test('counts shots per period', () => {
  const events = [
    { team: 'Arsenal', type: 'Shot', period: 1 },
    { team: 'Arsenal', type: 'Shot', period: 1 },
    { team: 'Arsenal', type: 'Shot', period: 2 }
  ];

  assert.deepEqual(shotPeriodCounts(events), [
    { team: 'Arsenal', period: 1, shots: 2, goals: 0 },
    { team: 'Arsenal', period: 2, shots: 1, goals: 0 }
  ]);
});

test('goals counted', () => {
  const events = [
    { team: 'Chelsea', type: 'Shot', period: 1, outcome: 'Goal' },
    { team: 'Chelsea', type: 'Shot', period: 1, outcome: 'Saved' },
    { team: 'Chelsea', type: 'Shot', period: 2, outcome: 'Goal' }
  ];

  assert.deepEqual(shotPeriodCounts(events), [
    { team: 'Chelsea', period: 1, shots: 2, goals: 1 },
    { team: 'Chelsea', period: 2, shots: 1, goals: 1 }
  ]);
});

test('periods separated', () => {
  const events = [
    { team: 'Liverpool', type: 'Shot', period: 1 },
    { team: 'Liverpool', type: 'Shot', period: 2 }
  ];

  assert.deepEqual(shotPeriodCounts(events), [
    { team: 'Liverpool', period: 1, shots: 1, goals: 0 },
    { team: 'Liverpool', period: 2, shots: 1, goals: 0 }
  ]);
});

test('invalid period ignored', () => {
  const events = [
    { team: 'Everton', type: 'Shot', period: 1 },
    { team: 'Everton', type: 'Shot', period: 0 },
    { team: 'Everton', type: 'Shot', period: -1 },
    { team: 'Everton', type: 'Shot', period: 1.5 },
    { team: 'Everton', type: 'Shot', period: '1' },
    { team: 'Everton', type: 'Shot', period: null },
    { team: 'Everton', type: 'Shot' }
  ];

  assert.deepEqual(shotPeriodCounts(events), [{ team: 'Everton', period: 1, shots: 1, goals: 0 }]);
});

test('missing team ignored', () => {
  const events = [
    { team: 'Arsenal', type: 'Shot', period: 1 },
    { team: '', type: 'Shot', period: 1 },
    { team: '   ', type: 'Shot', period: 1 },
    { team: null, type: 'Shot', period: 1 },
    { team: undefined, type: 'Shot', period: 1 },
    { type: 'Shot', period: 1 }
  ];

  assert.deepEqual(shotPeriodCounts(events), [{ team: 'Arsenal', period: 1, shots: 1, goals: 0 }]);
});

test('ordering', () => {
  const events = [
    { team: 'Zebra FC', type: 'Shot', period: 2 },
    { team: 'Arsenal', type: 'Shot', period: 2 },
    { team: 'Arsenal', type: 'Shot', period: 1 },
    { team: 'Zebra FC', type: 'Shot', period: 1 }
  ];

  assert.deepEqual(shotPeriodCounts(events), [
    { team: 'Arsenal', period: 1, shots: 1, goals: 0 },
    { team: 'Arsenal', period: 2, shots: 1, goals: 0 },
    { team: 'Zebra FC', period: 1, shots: 1, goals: 0 },
    { team: 'Zebra FC', period: 2, shots: 1, goals: 0 }
  ]);
});

test('non-array input', () => {
  for (const input of [undefined, null, {}, 'string', 123, true]) {
    assert.deepEqual(shotPeriodCounts(input), []);
  }
  assert.deepEqual(shotPeriodCounts([]), []);
});

test('inputs not mutated', () => {
  const events = Object.freeze([
    Object.freeze({ team: 'Arsenal', type: 'Shot', period: 1, outcome: 'Goal' }),
    Object.freeze({ team: 'Arsenal', type: 'Shot', period: 2, outcome: 'Saved' })
  ]);
  const snapshot = structuredClone(events);

  const result = shotPeriodCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Arsenal', period: 1, shots: 1, goals: 1 },
    { team: 'Arsenal', period: 2, shots: 1, goals: 0 }
  ]);
});
