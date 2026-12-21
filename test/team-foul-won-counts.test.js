const assert = require('node:assert/strict');
const test = require('node:test');
const { teamFoulWonCounts } = require('../src/lib/team-foul-won-counts.js');

test('counts fouls won per team', () => {
  const events = [
    { team: 'Team A', type: 'foul-won' },
    { team: 'Team B', type: 'foul-won' },
    { team: 'Team A', type: 'foul-won' },
    { team: 'Team A', type: 'foul-won' },
    { team: 'Team B', type: 'foul-won' }
  ];

  assert.deepEqual(teamFoulWonCounts(events), [
    { team: 'Team A', foulsWon: 3 },
    { team: 'Team B', foulsWon: 2 }
  ]);
});

test('supports case-insensitive and hyphen/space variations of foul-won type', () => {
  const events = [
    { team: 'Team A', type: 'foul-won' },
    { team: 'Team B', type: 'Foul-Won' },
    { team: 'Team C', type: 'FOUL-WON' },
    { team: 'Team D', type: 'foul won' },
    { team: 'Team E', type: 'Foul Won' }
  ];

  assert.deepEqual(teamFoulWonCounts(events), [
    { team: 'Team A', foulsWon: 1 },
    { team: 'Team B', foulsWon: 1 },
    { team: 'Team C', foulsWon: 1 },
    { team: 'Team D', foulsWon: 1 },
    { team: 'Team E', foulsWon: 1 }
  ]);
});

test('ignores events with types other than foul-won', () => {
  const events = [
    { team: 'Team A', type: 'Pass' },
    { team: 'Team A', type: 'Shot' },
    { team: 'Team A', type: 'Foul Committed' },
    { team: 'Team B', type: 'foul-won' }
  ];

  assert.deepEqual(teamFoulWonCounts(events), [
    { team: 'Team B', foulsWon: 1 }
  ]);
});

test('ignores events with missing, empty, whitespace-only, or non-string team', () => {
  const events = [
    { team: '', type: 'foul-won' },
    { team: '   ', type: 'foul-won' },
    { team: null, type: 'foul-won' },
    { team: undefined, type: 'foul-won' },
    { team: 123, type: 'foul-won' },
    { type: 'foul-won' },
    { team: 'Team A', type: 'foul-won' }
  ];

  assert.deepEqual(teamFoulWonCounts(events), [
    { team: 'Team A', foulsWon: 1 }
  ]);
});

test('orders by foulsWon descending then team ascending on ties', () => {
  const events = [
    { team: 'Gamma', type: 'foul-won' },
    { team: 'Alpha', type: 'foul-won' },
    { team: 'Beta', type: 'foul-won' },
    { team: 'Beta', type: 'foul-won' },
    { team: 'Delta', type: 'foul-won' },
    { team: 'Delta', type: 'foul-won' },
    { team: 'Delta', type: 'foul-won' }
  ];

  assert.deepEqual(teamFoulWonCounts(events), [
    { team: 'Delta', foulsWon: 3 },
    { team: 'Beta', foulsWon: 2 },
    { team: 'Alpha', foulsWon: 1 },
    { team: 'Gamma', foulsWon: 1 }
  ]);
});

test('returns empty array for empty input array', () => {
  assert.deepEqual(teamFoulWonCounts([]), []);
});

test('returns empty array for non-array inputs', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(teamFoulWonCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { team: 'Team B', type: 'foul-won' },
    { team: 'Team A', type: 'foul-won' },
    { team: 'Team B', type: 'Pass' }
  ];
  const snapshot = structuredClone(events);
  Object.freeze(events);
  for (const event of events) {
    Object.freeze(event);
  }

  const result = teamFoulWonCounts(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Team A', foulsWon: 1 },
    { team: 'Team B', foulsWon: 1 }
  ]);
});
