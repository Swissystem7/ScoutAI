const assert = require('node:assert/strict');
const test = require('node:test');
const { duelWinRate } = require('../src/lib/duel-win-rate.js');

test('single player duel win rate', () => {
  const events = [
    { player: 'Avi Cohen', type: 'duel', won: true },
    { player: 'Avi Cohen', type: 'duel', won: false },
    { player: 'Avi Cohen', type: 'duel', won: true },
    { player: 'Avi Cohen', type: 'duel', won: true }
  ];
  assert.deepEqual(duelWinRate(events), [{ player: 'Avi Cohen', duels: 4, won: 3, winRate: 0.75 }]);
});

test('several players sorted by winRate descending', () => {
  const events = [
    { player: 'Low', type: 'duel', won: false },
    { player: 'Low', type: 'duel', won: false },
    { player: 'Mid', type: 'duel', won: true },
    { player: 'Mid', type: 'duel', won: false },
    { player: 'High', type: 'duel', won: true },
    { player: 'High', type: 'duel', won: true }
  ];
  assert.deepEqual(duelWinRate(events), [
    { player: 'High', duels: 2, won: 2, winRate: 1 },
    { player: 'Mid', duels: 2, won: 1, winRate: 0.5 },
    { player: 'Low', duels: 2, won: 0, winRate: 0 }
  ]);
});

test('ties broken by duels descending then player ascending', () => {
  const events = [
    // Zeta: 1/2 = 0.5
    { player: 'Zeta', type: 'duel', won: true },
    { player: 'Zeta', type: 'duel', won: false },
    // Beta: 2/4 = 0.5
    { player: 'Beta', type: 'duel', won: true },
    { player: 'Beta', type: 'duel', won: true },
    { player: 'Beta', type: 'duel', won: false },
    { player: 'Beta', type: 'duel', won: false },
    // Alpha: 1/2 = 0.5
    { player: 'Alpha', type: 'duel', won: true },
    { player: 'Alpha', type: 'duel', won: false },
    // Gamma: 2/4 = 0.5
    { player: 'Gamma', type: 'duel', won: true },
    { player: 'Gamma', type: 'duel', won: false },
    { player: 'Gamma', type: 'duel', won: true },
    { player: 'Gamma', type: 'duel', won: false }
  ];
  assert.deepEqual(duelWinRate(events), [
    { player: 'Beta', duels: 4, won: 2, winRate: 0.5 },
    { player: 'Gamma', duels: 4, won: 2, winRate: 0.5 },
    { player: 'Alpha', duels: 2, won: 1, winRate: 0.5 },
    { player: 'Zeta', duels: 2, won: 1, winRate: 0.5 }
  ]);
});

test('non-duel events are ignored', () => {
  const events = [
    { player: 'Dana', type: 'pass', won: true },
    { player: 'Dana', type: 'shot', won: false },
    { player: 'Dana', type: 'Duel', won: true },
    { player: 'Dana', type: 'duel', won: true },
    { player: 'Omer', type: 'pressure', won: true }
  ];
  assert.deepEqual(duelWinRate(events), [{ player: 'Dana', duels: 1, won: 1, winRate: 1 }]);
});

test('non-boolean won values and invalid players are ignored', () => {
  const events = [
    { player: 'Noa', type: 'duel', won: true },
    { player: 'Noa', type: 'duel', won: 1 },
    { player: 'Noa', type: 'duel', won: 0 },
    { player: 'Noa', type: 'duel', won: 'true' },
    { player: 'Noa', type: 'duel', won: null },
    { player: 'Noa', type: 'duel' },
    { player: '', type: 'duel', won: true },
    { player: '   ', type: 'duel', won: true },
    { player: 42, type: 'duel', won: true },
    { player: null, type: 'duel', won: true },
    null,
    'not-an-event'
  ];
  assert.deepEqual(duelWinRate(events), [{ player: 'Noa', duels: 1, won: 1, winRate: 1 }]);
});

test('minDuels filters out players below the threshold and defaults to 1', () => {
  const events = [
    { player: 'One', type: 'duel', won: true },
    { player: 'Two', type: 'duel', won: true },
    { player: 'Two', type: 'duel', won: false },
    { player: 'Three', type: 'duel', won: true },
    { player: 'Three', type: 'duel', won: true },
    { player: 'Three', type: 'duel', won: false }
  ];
  assert.deepEqual(duelWinRate(events, { minDuels: 2 }), [
    { player: 'Three', duels: 3, won: 2, winRate: 0.667 },
    { player: 'Two', duels: 2, won: 1, winRate: 0.5 }
  ]);
  assert.deepEqual(duelWinRate(events, { minDuels: 3 }), [{ player: 'Three', duels: 3, won: 2, winRate: 0.667 }]);
  assert.deepEqual(duelWinRate(events, { minDuels: 4 }), []);
  // Invalid minDuels falls back to default 1
  assert.equal(duelWinRate(events, { minDuels: 0 }).length, 3);
  assert.equal(duelWinRate(events, { minDuels: -2 }).length, 3);
  assert.equal(duelWinRate(events, { minDuels: 1.5 }).length, 3);
});

test('winRate is rounded to 3 decimals', () => {
  const events = [
    // 1/3 = 0.3333... -> 0.333
    { player: 'Third', type: 'duel', won: true },
    { player: 'Third', type: 'duel', won: false },
    { player: 'Third', type: 'duel', won: false },
    // 2/3 = 0.6666... -> 0.667
    { player: 'TwoThirds', type: 'duel', won: true },
    { player: 'TwoThirds', type: 'duel', won: true },
    { player: 'TwoThirds', type: 'duel', won: false },
    // 1/6 = 0.1666... -> 0.167
    { player: 'Sixth', type: 'duel', won: true },
    { player: 'Sixth', type: 'duel', won: false },
    { player: 'Sixth', type: 'duel', won: false },
    { player: 'Sixth', type: 'duel', won: false },
    { player: 'Sixth', type: 'duel', won: false },
    { player: 'Sixth', type: 'duel', won: false }
  ];
  assert.deepEqual(duelWinRate(events), [
    { player: 'TwoThirds', duels: 3, won: 2, winRate: 0.667 },
    { player: 'Third', duels: 3, won: 1, winRate: 0.333 },
    { player: 'Sixth', duels: 6, won: 1, winRate: 0.167 }
  ]);
});

test('empty and non-array inputs return an empty array', () => {
  assert.deepEqual(duelWinRate([]), []);
  for (const input of [undefined, null, {}, 'duel', 123, true]) {
    assert.deepEqual(duelWinRate(input), []);
  }
});

test('input events array, event objects, and opts are not mutated', () => {
  const events = [
    { player: 'B', type: 'duel', won: false },
    { player: 'A', type: 'duel', won: true },
    { player: 'B', type: 'duel', won: true }
  ];
  const opts = { minDuels: 1 };
  const eventsSnapshot = structuredClone(events);
  const optsSnapshot = structuredClone(opts);

  const result = duelWinRate(events, opts);
  assert.equal(result.length, 2);
  assert.deepEqual(events, eventsSnapshot);
  assert.deepEqual(opts, optsSnapshot);
});
