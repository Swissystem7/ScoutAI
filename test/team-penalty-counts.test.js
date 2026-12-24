'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { teamPenaltyCounts } = require('../src/lib/team-penalty-counts.js');

test('counts penalties taken and scored per team', () => {
  const events = [
    { team: 'Blue FC', type: 'penalty', scored: true },
    { team: 'Red United', type: 'penalty', scored: false },
    { team: 'Blue FC', type: 'penalty', scored: false },
    { team: 'Blue FC', type: 'penalty', scored: true }
  ];
  assert.deepEqual(teamPenaltyCounts(events), [
    { team: 'Blue FC', taken: 3, scored: 2, missed: 1 },
    { team: 'Red United', taken: 1, scored: 0, missed: 1 }
  ]);
});

test('derives missed as taken minus scored', () => {
  const events = [
    { team: 'Alpha', type: 'penalty', scored: true },
    { team: 'Alpha', type: 'penalty', scored: true },
    { team: 'Alpha', type: 'penalty', scored: false },
    { team: 'Alpha', type: 'penalty', scored: false },
    { team: 'Alpha', type: 'penalty', scored: false }
  ];
  assert.deepEqual(teamPenaltyCounts(events), [{ team: 'Alpha', taken: 5, scored: 2, missed: 3 }]);
});

test('matches type case-insensitively', () => {
  const events = [
    { team: 'Alpha', type: 'Penalty', scored: true },
    { team: 'Alpha', type: 'PENALTY', scored: false },
    { team: 'Alpha', type: 'pEnAlTy', scored: true }
  ];
  assert.deepEqual(teamPenaltyCounts(events), [{ team: 'Alpha', taken: 3, scored: 2, missed: 1 }]);
});

test('ignores events of other types', () => {
  const events = [
    { team: 'Alpha', type: 'free kick', scored: true },
    { team: 'Alpha', type: 'corner', scored: true },
    { team: 'Alpha', type: 'penalties', scored: true },
    { team: 'Beta', type: 'penalty', scored: true }
  ];
  assert.deepEqual(teamPenaltyCounts(events), [{ team: 'Beta', taken: 1, scored: 1, missed: 0 }]);
});

test('ignores events with non-boolean scored', () => {
  const events = [
    { team: 'Alpha', type: 'penalty', scored: 'true' },
    { team: 'Alpha', type: 'penalty', scored: 1 },
    { team: 'Alpha', type: 'penalty', scored: null },
    { team: 'Alpha', type: 'penalty' },
    { team: 'Alpha', type: 'penalty', scored: true }
  ];
  assert.deepEqual(teamPenaltyCounts(events), [{ team: 'Alpha', taken: 1, scored: 1, missed: 0 }]);
});

test('ignores events with missing or invalid team', () => {
  const events = [
    null,
    undefined,
    'bad event',
    { type: 'penalty', scored: true },
    { team: '', type: 'penalty', scored: true },
    { team: '   ', type: 'penalty', scored: true },
    { team: null, type: 'penalty', scored: true },
    { team: 123, type: 'penalty', scored: true },
    { team: 'Valid FC', type: 'penalty', scored: false }
  ];
  assert.deepEqual(teamPenaltyCounts(events), [{ team: 'Valid FC', taken: 1, scored: 0, missed: 1 }]);
});

test('sorts by taken descending and breaks ties by team ascending', () => {
  const events = [
    { team: 'Zeta', type: 'penalty', scored: true },
    { team: 'Zeta', type: 'penalty', scored: false },
    { team: 'Alpha', type: 'penalty', scored: false },
    { team: 'Alpha', type: 'penalty', scored: false },
    { team: 'Gamma', type: 'penalty', scored: true },
    { team: 'Beta', type: 'penalty', scored: true },
    { team: 'Beta', type: 'penalty', scored: true },
    { team: 'Beta', type: 'penalty', scored: true }
  ];
  assert.deepEqual(teamPenaltyCounts(events), [
    { team: 'Beta', taken: 3, scored: 3, missed: 0 },
    { team: 'Alpha', taken: 2, scored: 0, missed: 2 },
    { team: 'Zeta', taken: 2, scored: 1, missed: 1 },
    { team: 'Gamma', taken: 1, scored: 1, missed: 0 }
  ]);
});

test('returns an empty array for empty input', () => {
  assert.deepEqual(teamPenaltyCounts([]), []);
});

test('returns an empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(teamPenaltyCounts(input), []);
  }
});

test('does not mutate the input array or its event objects', () => {
  const events = [
    { team: 'B Team', type: 'penalty', scored: true },
    { team: 'A Team', type: 'Penalty', scored: false }
  ];
  const snapshot = structuredClone(events);
  Object.freeze(events);
  for (const event of events) {
    Object.freeze(event);
  }

  const result = teamPenaltyCounts(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'A Team', taken: 1, scored: 0, missed: 1 },
    { team: 'B Team', taken: 1, scored: 1, missed: 0 }
  ]);
});
