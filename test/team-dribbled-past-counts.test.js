'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { teamDribbledPastCounts } = require('../src/lib/team-dribbled-past-counts.js');

test('counts times dribbled past per team', () => {
  const events = [
    { team: 'Blue FC', type: 'dribbled-past' },
    { team: 'Red United', type: 'dribbled-past' },
    { team: 'Blue FC', type: 'dribbled-past' },
    { team: 'Blue FC', type: 'dribbled-past' }
  ];
  assert.deepEqual(teamDribbledPastCounts(events), [
    { team: 'Blue FC', dribbledPast: 3 },
    { team: 'Red United', dribbledPast: 1 }
  ]);
});

test('case-insensitive and variant type matching', () => {
  const events = [
    { team: 'Alpha', type: 'DRIBBLED-PAST' },
    { team: 'Beta', type: 'Dribbled Past' },
    { team: 'Gamma', type: 'dribbledpast' },
    { team: 'Alpha', type: 'Dribbled_Past' }
  ];
  assert.deepEqual(teamDribbledPastCounts(events), [
    { team: 'Alpha', dribbledPast: 2 },
    { team: 'Beta', dribbledPast: 1 },
    { team: 'Gamma', dribbledPast: 1 }
  ]);
});

test('other event types are ignored', () => {
  const events = [
    { team: 'Blue FC', type: 'dribbled-past' },
    { team: 'Blue FC', type: 'Pass' },
    { team: 'Blue FC', type: 'Shot' },
    { team: 'Red United', type: 'Pressure' },
    { team: 'Red United', type: 'Tackle' }
  ];
  assert.deepEqual(teamDribbledPastCounts(events), [{ team: 'Blue FC', dribbledPast: 1 }]);
});

test('missing, empty or invalid team are ignored', () => {
  const events = [
    null,
    undefined,
    'not an event',
    { type: 'dribbled-past' },
    { team: '', type: 'dribbled-past' },
    { team: '   ', type: 'dribbled-past' },
    { team: null, type: 'dribbled-past' },
    { team: 123, type: 'dribbled-past' },
    { team: 'Blue FC', type: 'dribbled-past' }
  ];
  assert.deepEqual(teamDribbledPastCounts(events), [{ team: 'Blue FC', dribbledPast: 1 }]);
});

test('ordering by dribbledPast descending and ties by team ascending', () => {
  const events = [
    { team: 'Valencia', type: 'dribbled-past' },
    { team: 'Arsenal', type: 'dribbled-past' },
    { team: 'Milan', type: 'dribbled-past' },
    { team: 'Valencia', type: 'dribbled-past' },
    { team: 'Arsenal', type: 'dribbled-past' },
    { team: 'Milan', type: 'dribbled-past' },
    { team: 'Gamma', type: 'dribbled-past' }
  ];
  assert.deepEqual(teamDribbledPastCounts(events), [
    { team: 'Arsenal', dribbledPast: 2 },
    { team: 'Milan', dribbledPast: 2 },
    { team: 'Valencia', dribbledPast: 2 },
    { team: 'Gamma', dribbledPast: 1 }
  ]);
});

test('empty input returns an empty array', () => {
  assert.deepEqual(teamDribbledPastCounts([]), []);
});

test('non-array input returns an empty array', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(teamDribbledPastCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ team: 'Red United', type: 'dribbled-past' }),
    Object.freeze({ team: 'Blue FC', type: 'dribbled-past' }),
    Object.freeze({ team: 'Blue FC', type: 'dribbled-past' })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = teamDribbledPastCounts(events);
  assert.deepEqual(result, [
    { team: 'Blue FC', dribbledPast: 2 },
    { team: 'Red United', dribbledPast: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});
