'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { teamTackleSuccess } = require('../src/lib/team-tackle-success.js');

test('calculates attempted and won per team', () => {
  const events = [
    { team: 'Arsenal', type: 'tackle', won: true },
    { team: 'Arsenal', type: 'tackle', won: false },
    { team: 'Chelsea', type: 'tackle', won: true }
  ];
  assert.deepEqual(teamTackleSuccess(events), [
    { team: 'Chelsea', attempted: 1, won: 1, successRate: 1 },
    { team: 'Arsenal', attempted: 2, won: 1, successRate: 0.5 }
  ]);
});

test('rounds successRate to 3 decimal places', () => {
  const events = [
    { team: 'Team A', type: 'tackle', won: true },
    { team: 'Team A', type: 'tackle', won: false },
    { team: 'Team A', type: 'tackle', won: false },
    { team: 'Team B', type: 'tackle', won: true },
    { team: 'Team B', type: 'tackle', won: true },
    { team: 'Team B', type: 'tackle', won: false }
  ];
  assert.deepEqual(teamTackleSuccess(events), [
    { team: 'Team B', attempted: 3, won: 2, successRate: 0.667 },
    { team: 'Team A', attempted: 3, won: 1, successRate: 0.333 }
  ]);
});

test('treats tackle type case-insensitively', () => {
  const events = [
    { team: 'Team A', type: 'tackle', won: true },
    { team: 'Team A', type: 'TACKLE', won: true },
    { team: 'Team A', type: 'Tackle', won: true }
  ];
  assert.deepEqual(teamTackleSuccess(events), [{ team: 'Team A', attempted: 3, won: 3, successRate: 1 }]);
});

test('ignores other event types', () => {
  const events = [
    { team: 'Team A', type: 'pass', won: true },
    { team: 'Team A', type: 'foul', won: false },
    { team: 'Team A', type: 'tackle', won: true }
  ];
  assert.deepEqual(teamTackleSuccess(events), [{ team: 'Team A', attempted: 1, won: 1, successRate: 1 }]);
});

test('ignores non-boolean won values', () => {
  const events = [
    { team: 'Team A', type: 'tackle', won: 1 },
    { team: 'Team A', type: 'tackle', won: 'true' },
    { team: 'Team A', type: 'tackle', won: null },
    { team: 'Team A', type: 'tackle', won: undefined },
    { team: 'Team A', type: 'tackle', won: true }
  ];
  assert.deepEqual(teamTackleSuccess(events), [{ team: 'Team A', attempted: 1, won: 1, successRate: 1 }]);
});

test('ignores missing, null, or empty string team', () => {
  const events = [
    { type: 'tackle', won: true },
    { team: null, type: 'tackle', won: true },
    { team: '', type: 'tackle', won: true },
    { team: '   ', type: 'tackle', won: true },
    { team: 'Valid Team', type: 'tackle', won: true }
  ];
  assert.deepEqual(teamTackleSuccess(events), [{ team: 'Valid Team', attempted: 1, won: 1, successRate: 1 }]);
});

test('sorts by successRate descending then team ascending on ties', () => {
  const events = [
    { team: 'Beta', type: 'tackle', won: false },
    { team: 'Alpha', type: 'tackle', won: true },
    { team: 'Gamma', type: 'tackle', won: true }
  ];
  assert.deepEqual(teamTackleSuccess(events), [
    { team: 'Alpha', attempted: 1, won: 1, successRate: 1 },
    { team: 'Gamma', attempted: 1, won: 1, successRate: 1 },
    { team: 'Beta', attempted: 1, won: 0, successRate: 0 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(teamTackleSuccess([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(teamTackleSuccess(null), []);
  assert.deepEqual(teamTackleSuccess(undefined), []);
  assert.deepEqual(teamTackleSuccess({}), []);
  assert.deepEqual(teamTackleSuccess('events'), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    { team: 'Team A', type: 'tackle', won: true },
    { team: 'Team B', type: 'tackle', won: false }
  ];
  const eventsCopy = JSON.parse(JSON.stringify(events));
  teamTackleSuccess(events);
  assert.deepEqual(events, eventsCopy);
});
