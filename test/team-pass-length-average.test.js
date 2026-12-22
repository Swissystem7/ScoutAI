'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { teamPassLengthAverage } = require('../src/lib/team-pass-length-average.js');

test('computes average pass length per team', () => {
  const events = [
    { team: 'Arsenal', type: 'pass', length: 10 },
    { team: 'Arsenal', type: 'pass', length: 20 },
    { team: 'Arsenal', type: 'pass', length: 30 },
    { team: 'Barcelona', type: 'pass', length: 5 },
    { team: 'Barcelona', type: 'pass', length: 15 }
  ];

  assert.deepEqual(teamPassLengthAverage(events), [
    { team: 'Arsenal', passes: 3, avgLength: 20 },
    { team: 'Barcelona', passes: 2, avgLength: 10 }
  ]);
});

test('rounds avgLength to 2 decimals', () => {
  const events = [
    { team: 'Arsenal', type: 'pass', length: 1 },
    { team: 'Arsenal', type: 'pass', length: 2 },
    { team: 'Arsenal', type: 'pass', length: 2 },
    { team: 'Barcelona', type: 'pass', length: 10.124 },
    { team: 'Chelsea', type: 'pass', length: 10.126 }
  ];

  assert.deepEqual(teamPassLengthAverage(events), [
    { team: 'Chelsea', passes: 1, avgLength: 10.13 },
    { team: 'Barcelona', passes: 1, avgLength: 10.12 },
    { team: 'Arsenal', passes: 3, avgLength: 1.67 }
  ]);
});

test('ignores negative length', () => {
  const events = [
    { team: 'Arsenal', type: 'pass', length: 10 },
    { team: 'Arsenal', type: 'pass', length: -5 },
    { team: 'Barcelona', type: 'pass', length: -1 }
  ];

  assert.deepEqual(teamPassLengthAverage(events), [{ team: 'Arsenal', passes: 1, avgLength: 10 }]);
});

test('ignores non-pass types and counts pass case-insensitively', () => {
  const events = [
    { team: 'Arsenal', type: 'pass', length: 10 },
    { team: 'Arsenal', type: 'Pass', length: 20 },
    { team: 'Arsenal', type: 'PASS', length: 30 },
    { team: 'Arsenal', type: 'shot', length: 100 },
    { team: 'Barcelona', type: 'carry', length: 100 },
    { team: 'Barcelona', length: 100 }
  ];

  assert.deepEqual(teamPassLengthAverage(events), [{ team: 'Arsenal', passes: 3, avgLength: 20 }]);
});

test('ignores non-finite length', () => {
  const events = [
    { team: 'Arsenal', type: 'pass', length: 10 },
    { team: 'Arsenal', type: 'pass', length: Number.NaN },
    { team: 'Arsenal', type: 'pass', length: Number.POSITIVE_INFINITY },
    { team: 'Arsenal', type: 'pass', length: Number.NEGATIVE_INFINITY },
    { team: 'Arsenal', type: 'pass', length: '10' },
    { team: 'Arsenal', type: 'pass', length: null },
    { team: 'Arsenal', type: 'pass' }
  ];

  assert.deepEqual(teamPassLengthAverage(events), [{ team: 'Arsenal', passes: 1, avgLength: 10 }]);
});

test('normalises numeric team with String(team).trim()', () => {
  const events = [
    { team: 42, type: 'pass', length: 10 },
    { team: '42', type: 'pass', length: 30 },
    { team: 7, type: 'pass', length: 5 },
    { team: '  Arsenal  ', type: 'pass', length: 8 },
    { team: Number.NaN, type: 'pass', length: 100 },
    { team: Number.POSITIVE_INFINITY, type: 'pass', length: 100 }
  ];

  assert.deepEqual(teamPassLengthAverage(events), [
    { team: '42', passes: 2, avgLength: 20 },
    { team: 'Arsenal', passes: 1, avgLength: 8 },
    { team: '7', passes: 1, avgLength: 5 }
  ]);
});

test('ignores null and non-object records', () => {
  const events = [
    null,
    undefined,
    'not-an-event',
    42,
    true,
    { team: 'Arsenal', type: 'pass', length: 12 }
  ];

  assert.deepEqual(teamPassLengthAverage(events), [{ team: 'Arsenal', passes: 1, avgLength: 12 }]);
});

test('ignores team empty after trim', () => {
  const events = [
    { team: '', type: 'pass', length: 10 },
    { team: '   ', type: 'pass', length: 10 },
    { team: null, type: 'pass', length: 10 },
    { team: { name: 'Arsenal' }, type: 'pass', length: 10 },
    { type: 'pass', length: 10 },
    { team: 'Arsenal', type: 'pass', length: 10 }
  ];

  assert.deepEqual(teamPassLengthAverage(events), [{ team: 'Arsenal', passes: 1, avgLength: 10 }]);
});

test('orders by avgLength descending and breaks ties by team ascending', () => {
  const events = [
    { team: 'Valencia', type: 'pass', length: 10 },
    { team: 'Arsenal', type: 'pass', length: 20 },
    { team: 'Milan', type: 'pass', length: 10 },
    { team: 'Barcelona', type: 'pass', length: 15 }
  ];

  assert.deepEqual(teamPassLengthAverage(events), [
    { team: 'Arsenal', passes: 1, avgLength: 20 },
    { team: 'Barcelona', passes: 1, avgLength: 15 },
    { team: 'Milan', passes: 1, avgLength: 10 },
    { team: 'Valencia', passes: 1, avgLength: 10 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(teamPassLengthAverage([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(teamPassLengthAverage(null), []);
  assert.deepEqual(teamPassLengthAverage(undefined), []);
  assert.deepEqual(teamPassLengthAverage({}), []);
  assert.deepEqual(teamPassLengthAverage('events'), []);
  assert.deepEqual(teamPassLengthAverage(123), []);
  assert.deepEqual(teamPassLengthAverage(true), []);
});

test('does not mutate inputs', () => {
  const events = [
    Object.freeze({ team: 'Barcelona', type: 'pass', length: 10 }),
    Object.freeze({ team: 'Arsenal', type: 'pass', length: 20 }),
    Object.freeze({ team: 'Arsenal', type: 'shot', length: 999 })
  ];
  Object.freeze(events);

  const snapshot = structuredClone(events);
  const result = teamPassLengthAverage(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Arsenal', passes: 1, avgLength: 20 },
    { team: 'Barcelona', passes: 1, avgLength: 10 }
  ]);
});
