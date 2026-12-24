const assert = require('node:assert/strict');
const test = require('node:test');
const { teamDribbleSuccess } = require('../src/lib/team-dribble-success.js');

test('computes attempted and completed dribbles per team', () => {
  const events = [
    { team: 'Arsenal', type: 'dribble', completed: true },
    { team: 'Arsenal', type: 'dribble', completed: false },
    { team: 'Chelsea', type: 'dribble', completed: true },
    { team: 'Chelsea', type: 'dribble', completed: true }
  ];
  assert.deepEqual(teamDribbleSuccess(events), [
    { team: 'Chelsea', attempted: 2, completed: 2, successRate: 1 },
    { team: 'Arsenal', attempted: 2, completed: 1, successRate: 0.5 }
  ]);
});

test('rounds successRate to 3 decimals', () => {
  const events = [
    { team: 'Liverpool', type: 'dribble', completed: true },
    { team: 'Liverpool', type: 'dribble', completed: false },
    { team: 'Liverpool', type: 'dribble', completed: false }
  ];
  assert.deepEqual(teamDribbleSuccess(events), [{ team: 'Liverpool', attempted: 3, completed: 1, successRate: 0.333 }]);
});

test('treats type case-insensitively', () => {
  const events = [
    { team: 'City', type: 'Dribble', completed: true },
    { team: 'United', type: 'DRIBBLE', completed: false },
    { team: 'Town', type: 'dribble', completed: true }
  ];
  assert.deepEqual(teamDribbleSuccess(events), [
    { team: 'City', attempted: 1, completed: 1, successRate: 1 },
    { team: 'Town', attempted: 1, completed: 1, successRate: 1 },
    { team: 'United', attempted: 1, completed: 0, successRate: 0 }
  ]);
});

test('ignores non-dribble event types', () => {
  const events = [
    { team: 'Arsenal', type: 'Pass', completed: true },
    { team: 'Arsenal', type: 'Shot', completed: false },
    { team: 'Arsenal', type: 'dribble', completed: true }
  ];
  assert.deepEqual(teamDribbleSuccess(events), [{ team: 'Arsenal', attempted: 1, completed: 1, successRate: 1 }]);
});

test('ignores non-boolean completed values', () => {
  const events = [
    { team: 'Arsenal', type: 'dribble', completed: 1 },
    { team: 'Arsenal', type: 'dribble', completed: 'true' },
    { team: 'Arsenal', type: 'dribble', completed: null },
    { team: 'Arsenal', type: 'dribble', completed: undefined },
    { team: 'Arsenal', type: 'dribble', completed: true }
  ];
  assert.deepEqual(teamDribbleSuccess(events), [{ team: 'Arsenal', attempted: 1, completed: 1, successRate: 1 }]);
});

test('ignores missing, empty, or non-string team values', () => {
  const events = [
    { team: '', type: 'dribble', completed: true },
    { team: '   ', type: 'dribble', completed: true },
    { team: null, type: 'dribble', completed: true },
    { team: undefined, type: 'dribble', completed: true },
    { team: 123, type: 'dribble', completed: true },
    { type: 'dribble', completed: true },
    { team: 'Everton', type: 'dribble', completed: true }
  ];
  assert.deepEqual(teamDribbleSuccess(events), [{ team: 'Everton', attempted: 1, completed: 1, successRate: 1 }]);
});

test('sorts by successRate descending, then team ascending', () => {
  const events = [
    { team: 'Zeta', type: 'dribble', completed: false },
    { team: 'Beta', type: 'dribble', completed: true },
    { team: 'Beta', type: 'dribble', completed: false },
    { team: 'Alpha', type: 'dribble', completed: true },
    { team: 'Alpha', type: 'dribble', completed: false },
    { team: 'Delta', type: 'dribble', completed: true }
  ];
  assert.deepEqual(teamDribbleSuccess(events), [
    { team: 'Delta', attempted: 1, completed: 1, successRate: 1 },
    { team: 'Alpha', attempted: 2, completed: 1, successRate: 0.5 },
    { team: 'Beta', attempted: 2, completed: 1, successRate: 0.5 },
    { team: 'Zeta', attempted: 1, completed: 0, successRate: 0 }
  ]);
});

test('handles empty input and non-array inputs', () => {
  assert.deepEqual(teamDribbleSuccess([]), []);
  for (const input of [null, undefined, {}, 'dribble', 123, true]) {
    assert.deepEqual(teamDribbleSuccess(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { team: 'Arsenal', type: 'dribble', completed: true },
    { team: 'Chelsea', type: 'dribble', completed: false }
  ];
  const snapshot = JSON.parse(JSON.stringify(events));
  teamDribbleSuccess(events);
  assert.deepEqual(events, snapshot);
});
