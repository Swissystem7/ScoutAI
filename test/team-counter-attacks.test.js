'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { teamCounterAttacks } = require('../src/lib/team-counter-attacks.js');

test('counts a counter-attack possession once even with several counter events', () => {
  const events = [
    { team: 'Arsenal', possession: 1, playPattern: 'counter' },
    { team: 'Arsenal', possession: 1, playPattern: 'counter' },
    { team: 'Arsenal', possession: 1, playPattern: 'counter' },
    { team: 'Arsenal', possession: 2, playPattern: 'counter' }
  ];

  assert.deepEqual(teamCounterAttacks(events), [{ team: 'Arsenal', counterAttacks: 2 }]);
});

test('ignores possessions with other play patterns', () => {
  const events = [
    { team: 'Arsenal', possession: 1, playPattern: 'regular' },
    { team: 'Arsenal', possession: 2, playPattern: 'set piece' },
    { team: 'Arsenal', possession: 3, playPattern: 'counter' },
    { team: 'Chelsea', possession: 4, playPattern: 'kick off' },
    { team: 'Chelsea', possession: 5 }
  ];

  assert.deepEqual(teamCounterAttacks(events), [{ team: 'Arsenal', counterAttacks: 1 }]);
});

test('matches playPattern case-insensitively', () => {
  const events = [
    { team: 'Arsenal', possession: 1, playPattern: 'Counter' },
    { team: 'Arsenal', possession: 2, playPattern: 'COUNTER' },
    { team: 'Chelsea', possession: 3, playPattern: 'CoUnTeR' }
  ];

  assert.deepEqual(teamCounterAttacks(events), [
    { team: 'Arsenal', counterAttacks: 2 },
    { team: 'Chelsea', counterAttacks: 1 }
  ]);
});

test('ignores events with invalid possession', () => {
  const events = [
    { team: 'Arsenal', possession: 1, playPattern: 'counter' },
    { team: 'Arsenal', possession: '2', playPattern: 'counter' },
    { team: 'Arsenal', possession: Number.NaN, playPattern: 'counter' },
    { team: 'Arsenal', possession: Number.POSITIVE_INFINITY, playPattern: 'counter' },
    { team: 'Arsenal', possession: null, playPattern: 'counter' },
    { team: 'Arsenal', playPattern: 'counter' }
  ];

  assert.deepEqual(teamCounterAttacks(events), [{ team: 'Arsenal', counterAttacks: 1 }]);
});

test('normalises numeric teams to strings', () => {
  const events = [
    { team: 7, possession: 1, playPattern: 'counter' },
    { team: '7', possession: 2, playPattern: 'counter' },
    { team: 7, possession: 2, playPattern: 'counter' },
    { team: 12, possession: 3, playPattern: 'counter' }
  ];

  assert.deepEqual(teamCounterAttacks(events), [
    { team: '7', counterAttacks: 2 },
    { team: '12', counterAttacks: 1 }
  ]);
});

test('ignores null and non-object records', () => {
  const events = [
    null,
    undefined,
    'Arsenal',
    42,
    true,
    { team: 'Arsenal', possession: 1, playPattern: 'counter' }
  ];

  assert.deepEqual(teamCounterAttacks(events), [{ team: 'Arsenal', counterAttacks: 1 }]);
});

test('ignores teams that are empty after trim', () => {
  const events = [
    { team: '', possession: 1, playPattern: 'counter' },
    { team: '   ', possession: 2, playPattern: 'counter' },
    { team: ' Arsenal ', possession: 3, playPattern: 'counter' }
  ];

  assert.deepEqual(teamCounterAttacks(events), [{ team: 'Arsenal', counterAttacks: 1 }]);
});

test('orders by counterAttacks descending and breaks ties by team ascending', () => {
  const events = [
    { team: 'Valencia', possession: 1, playPattern: 'counter' },
    { team: 'Arsenal', possession: 2, playPattern: 'counter' },
    { team: 'Milan', possession: 3, playPattern: 'counter' },
    { team: 'Milan', possession: 4, playPattern: 'counter' },
    { team: 'Valencia', possession: 5, playPattern: 'counter' },
    { team: 'Arsenal', possession: 6, playPattern: 'counter' }
  ];

  assert.deepEqual(teamCounterAttacks(events), [
    { team: 'Arsenal', counterAttacks: 2 },
    { team: 'Milan', counterAttacks: 2 },
    { team: 'Valencia', counterAttacks: 2 }
  ]);
});

test('counts the same possession separately for different teams', () => {
  const events = [
    { team: 'Arsenal', possession: 1, playPattern: 'counter' },
    { team: 'Chelsea', possession: 1, playPattern: 'counter' }
  ];

  assert.deepEqual(teamCounterAttacks(events), [
    { team: 'Arsenal', counterAttacks: 1 },
    { team: 'Chelsea', counterAttacks: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(teamCounterAttacks([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(teamCounterAttacks(null), []);
  assert.deepEqual(teamCounterAttacks(undefined), []);
  assert.deepEqual(teamCounterAttacks({}), []);
  assert.deepEqual(teamCounterAttacks('events'), []);
  assert.deepEqual(teamCounterAttacks(123), []);
  assert.deepEqual(teamCounterAttacks(true), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ team: 'Barcelona', possession: 1, playPattern: 'counter' }),
    Object.freeze({ team: 'Arsenal', possession: 2, playPattern: 'counter' }),
    Object.freeze({ team: 'Arsenal', possession: 2, playPattern: 'counter' })
  ];
  Object.freeze(events);

  const snapshot = structuredClone(events);
  const result = teamCounterAttacks(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Arsenal', counterAttacks: 1 },
    { team: 'Barcelona', counterAttacks: 1 }
  ]);
});
