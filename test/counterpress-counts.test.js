'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { counterpressCounts } = require('../src/lib/counterpress-counts.js');

test('counts counterpress actions per team', () => {
  const events = [
    { team: 'Arsenal', counterpress: true },
    { team: 'Barcelona', counterpress: true },
    { team: 'Arsenal', counterpress: true },
    { team: 'Arsenal', counterpress: true }
  ];

  assert.deepEqual(counterpressCounts(events), [
    { team: 'Arsenal', counterpresses: 3 },
    { team: 'Barcelona', counterpresses: 1 }
  ]);
});

test('ignores events where counterpress is false', () => {
  const events = [
    { team: 'Arsenal', counterpress: true },
    { team: 'Arsenal', counterpress: false },
    { team: 'Chelsea', counterpress: false }
  ];

  assert.deepEqual(counterpressCounts(events), [{ team: 'Arsenal', counterpresses: 1 }]);
});

test('ignores events where counterpress is not a boolean true', () => {
  const events = [
    { team: 'Arsenal', counterpress: true },
    { team: 'Arsenal', counterpress: 1 },
    { team: 'Arsenal', counterpress: 'true' },
    { team: 'Barcelona', counterpress: {} },
    { team: 'Barcelona', counterpress: [] },
    { team: 'Chelsea', counterpress: null },
    { team: 'Chelsea', counterpress: undefined },
    { team: 'Chelsea' }
  ];

  assert.deepEqual(counterpressCounts(events), [{ team: 'Arsenal', counterpresses: 1 }]);
});

test('ignores events with missing, empty, or non-string team', () => {
  const events = [
    { team: 'Liverpool', counterpress: true },
    { counterpress: true },
    { team: '', counterpress: true },
    { team: '   ', counterpress: true },
    { team: null, counterpress: true },
    { team: undefined, counterpress: true },
    { team: 42, counterpress: true },
    { team: { name: 'Liverpool' }, counterpress: true },
    null,
    undefined,
    'not-an-event'
  ];

  assert.deepEqual(counterpressCounts(events), [{ team: 'Liverpool', counterpresses: 1 }]);
});

test('orders results by counterpresses descending', () => {
  const events = [
    { team: 'Alpha', counterpress: true },
    { team: 'Gamma', counterpress: true },
    { team: 'Gamma', counterpress: true },
    { team: 'Gamma', counterpress: true },
    { team: 'Beta', counterpress: true },
    { team: 'Beta', counterpress: true }
  ];

  assert.deepEqual(counterpressCounts(events), [
    { team: 'Gamma', counterpresses: 3 },
    { team: 'Beta', counterpresses: 2 },
    { team: 'Alpha', counterpresses: 1 }
  ]);
});

test('breaks ties by team name ascending', () => {
  const events = [
    { team: 'Valencia', counterpress: true },
    { team: 'Arsenal', counterpress: true },
    { team: 'Milan', counterpress: true },
    { team: 'Valencia', counterpress: true },
    { team: 'Arsenal', counterpress: true },
    { team: 'Milan', counterpress: true }
  ];

  assert.deepEqual(counterpressCounts(events), [
    { team: 'Arsenal', counterpresses: 2 },
    { team: 'Milan', counterpresses: 2 },
    { team: 'Valencia', counterpresses: 2 }
  ]);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(counterpressCounts(null), []);
  assert.deepEqual(counterpressCounts(undefined), []);
  assert.deepEqual(counterpressCounts({}), []);
  assert.deepEqual(counterpressCounts('events'), []);
  assert.deepEqual(counterpressCounts(123), []);
  assert.deepEqual(counterpressCounts(true), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ team: 'Barcelona', counterpress: true }),
    Object.freeze({ team: 'Arsenal', counterpress: true }),
    Object.freeze({ team: 'Arsenal', counterpress: false })
  ];
  Object.freeze(events);

  const snapshot = structuredClone(events);
  const result = counterpressCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Arsenal', counterpresses: 1 },
    { team: 'Barcelona', counterpresses: 1 }
  ]);
});

test('returns empty array for empty input array', () => {
  assert.deepEqual(counterpressCounts([]), []);
});
