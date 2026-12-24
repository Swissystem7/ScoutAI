'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { playerCounterAttacks } = require('../src/lib/player-counter-attacks.js');

test('counts counter events per player', () => {
  const events = [
    { player: 'Alice', playPattern: 'counter' },
    { player: 'Alice', playPattern: 'counter' },
    { player: 'Bob', playPattern: 'counter' }
  ];

  assert.deepEqual(playerCounterAttacks(events), [
    { player: 'Alice', counterAttacks: 2 },
    { player: 'Bob', counterAttacks: 1 }
  ]);
});

test('ignores other play patterns', () => {
  const events = [
    { player: 'Alice', playPattern: 'regular' },
    { player: 'Alice', playPattern: 'set piece' },
    { player: 'Alice', playPattern: 'counterattack' },
    { player: 'Bob', playPattern: 'counter' }
  ];

  assert.deepEqual(playerCounterAttacks(events), [{ player: 'Bob', counterAttacks: 1 }]);
});

test('ignores missing playPattern', () => {
  const events = [
    { player: 'Alice' },
    { player: 'Alice', playPattern: undefined },
    { player: 'Bob', playPattern: 'counter' }
  ];

  assert.deepEqual(playerCounterAttacks(events), [{ player: 'Bob', counterAttacks: 1 }]);
});

test('matches playPattern case-insensitively', () => {
  const events = [
    { player: 'Alice', playPattern: 'Counter' },
    { player: 'Alice', playPattern: 'COUNTER' },
    { player: 'Alice', playPattern: 'cOuNtEr' }
  ];

  assert.deepEqual(playerCounterAttacks(events), [{ player: 'Alice', counterAttacks: 3 }]);
});

test('normalises numeric player', () => {
  const events = [
    { player: 7, playPattern: 'counter' },
    { player: 7, playPattern: 'counter' },
    { player: ' 7 ', playPattern: 'counter' },
    { player: 10, playPattern: 'counter' }
  ];

  assert.deepEqual(playerCounterAttacks(events), [
    { player: '7', counterAttacks: 3 },
    { player: '10', counterAttacks: 1 }
  ]);
});

test('ignores null and non-object records', () => {
  const events = [null, undefined, 'counter', 42, true, { player: 'Alice', playPattern: 'counter' }];

  assert.deepEqual(playerCounterAttacks(events), [{ player: 'Alice', counterAttacks: 1 }]);
});

test('ignores player empty after trim', () => {
  const events = [
    { player: '', playPattern: 'counter' },
    { player: '   ', playPattern: 'counter' },
    { player: 'Alice', playPattern: 'counter' }
  ];

  assert.deepEqual(playerCounterAttacks(events), [{ player: 'Alice', counterAttacks: 1 }]);
});

test('orders by counterAttacks descending then player ascending on ties', () => {
  const events = [
    { player: 'Charlie', playPattern: 'counter' },
    { player: 'Alice', playPattern: 'counter' },
    { player: 'Bob', playPattern: 'counter' },
    { player: 'Bob', playPattern: 'counter' }
  ];

  assert.deepEqual(playerCounterAttacks(events), [
    { player: 'Bob', counterAttacks: 2 },
    { player: 'Alice', counterAttacks: 1 },
    { player: 'Charlie', counterAttacks: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerCounterAttacks([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(playerCounterAttacks(input), []);
  }
});

test('does not mutate inputs', () => {
  const events = [
    { player: 'Bob', playPattern: 'counter' },
    { player: 'Alice', playPattern: 'regular' },
    { player: 'Bob', playPattern: 'Counter' }
  ];
  const snapshot = structuredClone(events);

  assert.deepEqual(playerCounterAttacks(events), [{ player: 'Bob', counterAttacks: 2 }]);
  assert.deepEqual(events, snapshot);
});
