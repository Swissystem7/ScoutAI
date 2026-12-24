const assert = require('node:assert/strict');
const test = require('node:test');
const { teamCardCounts } = require('../src/lib/team-card-counts.js');

test('yellow and red cards per team', () => {
  const events = [
    { team: 'Team A', card: 'Yellow Card' },
    { team: 'Team B', card: 'Red Card' },
    { team: 'Team A', card: 'Yellow Card' },
    { team: 'Team A', card: 'Red Card' }
  ];

  assert.deepEqual(teamCardCounts(events), [
    { team: 'Team A', yellow: 2, red: 1 },
    { team: 'Team B', yellow: 0, red: 1 }
  ]);
});

test('second yellow counted as red', () => {
  const events = [
    { team: 'Team A', card: 'Yellow Card' },
    { team: 'Team A', card: 'Second Yellow' },
    { team: 'Team B', card: 'Second Yellow' }
  ];

  assert.deepEqual(teamCardCounts(events), [
    { team: 'Team A', yellow: 1, red: 1 },
    { team: 'Team B', yellow: 0, red: 1 }
  ]);
});

test('events without card ignored', () => {
  const events = [
    { team: 'Team A', card: 'Yellow Card' },
    { team: 'Team A', card: 'Blue Card' },
    { team: 'Team B', card: 'yellow card' },
    { team: 'Team C', card: null },
    { team: 'Team D' },
    { team: 'Team E', card: 123 },
    null,
    'not-an-event'
  ];

  assert.deepEqual(teamCardCounts(events), [{ team: 'Team A', yellow: 1, red: 0 }]);
});

test('missing team ignored', () => {
  const events = [
    { card: 'Yellow Card' },
    { team: undefined, card: 'Red Card' },
    { team: null, card: 'Second Yellow' },
    { team: '', card: 'Yellow Card' },
    { team: '   ', card: 'Red Card' },
    { team: 123, card: 'Yellow Card' },
    { team: 'Team A', card: 'Yellow Card' }
  ];

  assert.deepEqual(teamCardCounts(events), [{ team: 'Team A', yellow: 1, red: 0 }]);
});

test('sorted by team', () => {
  const events = [
    { team: 'Zebra FC', card: 'Yellow Card' },
    { team: 'Alpha FC', card: 'Yellow Card' },
    { team: 'Beta FC', card: 'Yellow Card' }
  ];

  assert.deepEqual(teamCardCounts(events), [
    { team: 'Alpha FC', yellow: 1, red: 0 },
    { team: 'Beta FC', yellow: 1, red: 0 },
    { team: 'Zebra FC', yellow: 1, red: 0 }
  ]);
});

test('empty input', () => {
  assert.deepEqual(teamCardCounts([]), []);
});

test('non-array input', () => {
  for (const input of [undefined, null, {}, 'Yellow Card', 42, true]) {
    assert.deepEqual(teamCardCounts(input), []);
  }
});

test('inputs not mutated', () => {
  const events = Object.freeze([
    Object.freeze({ team: 'Team B', card: 'Yellow Card' }),
    Object.freeze({ team: 'Team A', card: 'Second Yellow' })
  ]);
  const snapshot = structuredClone(events);

  const result = teamCardCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Team A', yellow: 0, red: 1 },
    { team: 'Team B', yellow: 1, red: 0 }
  ]);
});
