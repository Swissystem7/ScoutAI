const assert = require('node:assert/strict');
const test = require('node:test');
const { teamTackleCounts } = require('../src/lib/team-tackle-counts.js');

test('counts tackles per team', () => {
  const events = [
    { team: 'Blue FC', type: 'Tackle' },
    { team: 'Red United', type: 'Tackle' },
    { team: 'Blue FC', type: 'Tackle' },
    { team: 'Blue FC', type: 'Tackle' }
  ];
  assert.deepEqual(teamTackleCounts(events), [
    { team: 'Blue FC', tackles: 3 },
    { team: 'Red United', tackles: 1 }
  ]);
});

test('non-tackle events are ignored', () => {
  const events = [
    { team: 'Blue FC', type: 'Tackle' },
    { team: 'Blue FC', type: 'Pass' },
    { team: 'Blue FC', type: 'Shot' },
    { team: 'Red United', type: 'Pressure' },
    { team: 'Red United', type: 'Foul Committed' }
  ];
  assert.deepEqual(teamTackleCounts(events), [{ team: 'Blue FC', tackles: 1 }]);
});

test('events with missing, empty or invalid team are ignored', () => {
  const events = [
    null,
    undefined,
    'not an event',
    { type: 'Tackle' },
    { team: '', type: 'Tackle' },
    { team: '   ', type: 'Tackle' },
    { team: null, type: 'Tackle' },
    { team: 42, type: 'Tackle' },
    { team: 'Blue FC', type: 'Tackle' }
  ];
  assert.deepEqual(teamTackleCounts(events), [{ team: 'Blue FC', tackles: 1 }]);
});

test('orders results by tackles descending', () => {
  const events = [
    { team: 'Alpha', type: 'Tackle' },
    { team: 'Gamma', type: 'Tackle' },
    { team: 'Gamma', type: 'Tackle' },
    { team: 'Gamma', type: 'Tackle' },
    { team: 'Beta', type: 'Tackle' },
    { team: 'Beta', type: 'Tackle' }
  ];
  assert.deepEqual(teamTackleCounts(events), [
    { team: 'Gamma', tackles: 3 },
    { team: 'Beta', tackles: 2 },
    { team: 'Alpha', tackles: 1 }
  ]);
});

test('breaks ties by team name ascending', () => {
  const events = [
    { team: 'Valencia', type: 'Tackle' },
    { team: 'Arsenal', type: 'Tackle' },
    { team: 'Milan', type: 'Tackle' },
    { team: 'Valencia', type: 'Tackle' },
    { team: 'Arsenal', type: 'Tackle' },
    { team: 'Milan', type: 'Tackle' }
  ];
  assert.deepEqual(teamTackleCounts(events), [
    { team: 'Arsenal', tackles: 2 },
    { team: 'Milan', tackles: 2 },
    { team: 'Valencia', tackles: 2 }
  ]);
});

test('single team input', () => {
  const events = [
    { team: 'Lone Rangers', type: 'Tackle' },
    { team: 'Lone Rangers', type: 'Tackle' }
  ];
  assert.deepEqual(teamTackleCounts(events), [{ team: 'Lone Rangers', tackles: 2 }]);
});

test('empty input returns empty array', () => {
  assert.deepEqual(teamTackleCounts([]), []);
});

test('non-array input returns an empty array', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(teamTackleCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ team: 'Red United', type: 'Tackle' }),
    Object.freeze({ team: 'Blue FC', type: 'Tackle' }),
    Object.freeze({ team: 'Blue FC', type: 'Tackle' })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = teamTackleCounts(events);
  assert.deepEqual(result, [
    { team: 'Blue FC', tackles: 2 },
    { team: 'Red United', tackles: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});
