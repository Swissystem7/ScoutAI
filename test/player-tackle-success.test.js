const assert = require('node:assert/strict');
const test = require('node:test');
const { playerTackleSuccess } = require('../src/lib/player-tackle-success.js');

test('attempted and won per player', () => {
  const events = [
    { player: 'John Doe', type: 'tackle', won: true },
    { player: 'John Doe', type: 'tackle', won: false },
    { player: 'John Doe', type: 'tackle', won: true },
    { player: 'Jane Smith', type: 'tackle', won: false }
  ];
  assert.deepEqual(playerTackleSuccess(events), [
    { player: 'John Doe', attempted: 3, won: 2, successRate: 0.667 },
    { player: 'Jane Smith', attempted: 1, won: 0, successRate: 0 }
  ]);
});

test('successRate rounded to 3 decimals', () => {
  const events = [
    // 1/3 = 0.3333... -> 0.333
    { player: 'PlayerA', type: 'tackle', won: true },
    { player: 'PlayerA', type: 'tackle', won: false },
    { player: 'PlayerA', type: 'tackle', won: false },
    // 2/3 = 0.6666... -> 0.667
    { player: 'PlayerB', type: 'tackle', won: true },
    { player: 'PlayerB', type: 'tackle', won: true },
    { player: 'PlayerB', type: 'tackle', won: false }
  ];
  assert.deepEqual(playerTackleSuccess(events), [
    { player: 'PlayerB', attempted: 3, won: 2, successRate: 0.667 },
    { player: 'PlayerA', attempted: 3, won: 1, successRate: 0.333 }
  ]);
});

test('case-insensitive type matching', () => {
  const events = [
    { player: 'Alice', type: 'TACKLE', won: true },
    { player: 'Bob', type: 'Tackle', won: true },
    { player: 'Charlie', type: 'tackle', won: false }
  ];
  assert.deepEqual(playerTackleSuccess(events), [
    { player: 'Alice', attempted: 1, won: 1, successRate: 1 },
    { player: 'Bob', attempted: 1, won: 1, successRate: 1 },
    { player: 'Charlie', attempted: 1, won: 0, successRate: 0 }
  ]);
});

test('other types ignored', () => {
  const events = [
    { player: 'David', type: 'pass', won: true },
    { player: 'David', type: 'shot', won: true },
    { player: 'David', type: 'tackle', won: true }
  ];
  assert.deepEqual(playerTackleSuccess(events), [{ player: 'David', attempted: 1, won: 1, successRate: 1 }]);
});

test('non-boolean won ignored', () => {
  const events = [
    { player: 'Eva', type: 'tackle', won: true },
    { player: 'Eva', type: 'tackle', won: 1 },
    { player: 'Eva', type: 'tackle', won: 'true' },
    { player: 'Eva', type: 'tackle', won: null },
    { player: 'Eva', type: 'tackle', won: undefined },
    { player: 'Eva', type: 'tackle' }
  ];
  assert.deepEqual(playerTackleSuccess(events), [{ player: 'Eva', attempted: 1, won: 1, successRate: 1 }]);
});

test('missing or invalid player ignored', () => {
  const events = [
    { player: 'Frank', type: 'tackle', won: true },
    { player: '', type: 'tackle', won: true },
    { player: '   ', type: 'tackle', won: true },
    { player: null, type: 'tackle', won: true },
    { player: undefined, type: 'tackle', won: true },
    { type: 'tackle', won: true }
  ];
  assert.deepEqual(playerTackleSuccess(events), [{ player: 'Frank', attempted: 1, won: 1, successRate: 1 }]);
});

test('ordering and ties (successRate desc, player asc)', () => {
  const events = [
    // Zeta: 1/2 = 0.5
    { player: 'Zeta', type: 'tackle', won: true },
    { player: 'Zeta', type: 'tackle', won: false },
    // Alpha: 1/2 = 0.5
    { player: 'Alpha', type: 'tackle', won: true },
    { player: 'Alpha', type: 'tackle', won: false },
    // Beta: 2/2 = 1.0
    { player: 'Beta', type: 'tackle', won: true },
    { player: 'Beta', type: 'tackle', won: true }
  ];
  assert.deepEqual(playerTackleSuccess(events), [
    { player: 'Beta', attempted: 2, won: 2, successRate: 1 },
    { player: 'Alpha', attempted: 2, won: 1, successRate: 0.5 },
    { player: 'Zeta', attempted: 2, won: 1, successRate: 0.5 }
  ]);
});

test('empty and non-array inputs return empty array', () => {
  assert.deepEqual(playerTackleSuccess([]), []);
  for (const input of [undefined, null, {}, 'tackle', 123, true]) {
    assert.deepEqual(playerTackleSuccess(input), []);
  }
});

test('inputs not mutated', () => {
  const events = [
    { player: 'Zack', type: 'tackle', won: false },
    { player: 'Adam', type: 'tackle', won: true }
  ];
  const eventsSnapshot = structuredClone(events);

  const result = playerTackleSuccess(events);
  assert.equal(result.length, 2);
  assert.deepEqual(events, eventsSnapshot);
});
