const assert = require('node:assert/strict');
const test = require('node:test');
const { teamAerialDuels } = require('../src/lib/team-aerial-duels.js');

test('counts aerial duels won and lost per team', () => {
  const events = [
    { team: 'Arsenal', type: 'aerial-duel', won: true },
    { team: 'Arsenal', type: 'aerial-duel', won: true },
    { team: 'Arsenal', type: 'aerial-duel', won: false },
    { team: 'Chelsea', type: 'aerial-duel', won: false },
    { team: 'Chelsea', type: 'aerial-duel', won: false }
  ];
  assert.deepEqual(teamAerialDuels(events), [
    { team: 'Arsenal', won: 2, lost: 1, winRate: 0.667 },
    { team: 'Chelsea', won: 0, lost: 2, winRate: 0 }
  ]);
});

test('rounds winRate to 3 decimals', () => {
  const events = [
    { team: 'Third', type: 'aerial-duel', won: true },
    { team: 'Third', type: 'aerial-duel', won: false },
    { team: 'Third', type: 'aerial-duel', won: false },
    { team: 'Sixth', type: 'aerial-duel', won: true },
    { team: 'Sixth', type: 'aerial-duel', won: false },
    { team: 'Sixth', type: 'aerial-duel', won: false },
    { team: 'Sixth', type: 'aerial-duel', won: false },
    { team: 'Sixth', type: 'aerial-duel', won: false },
    { team: 'Sixth', type: 'aerial-duel', won: false }
  ];
  assert.deepEqual(teamAerialDuels(events), [
    { team: 'Third', won: 1, lost: 2, winRate: 0.333 },
    { team: 'Sixth', won: 1, lost: 5, winRate: 0.167 }
  ]);
});

test('matches type case-insensitively', () => {
  const events = [
    { team: 'Arsenal', type: 'Aerial-Duel', won: true },
    { team: 'Arsenal', type: 'AERIAL-DUEL', won: false },
    { team: 'Arsenal', type: 'aerial-duel', won: true }
  ];
  assert.deepEqual(teamAerialDuels(events), [{ team: 'Arsenal', won: 2, lost: 1, winRate: 0.667 }]);
});

test('ignores other event types', () => {
  const events = [
    { team: 'Arsenal', type: 'pass', won: true },
    { team: 'Arsenal', type: 'duel', won: true },
    { team: 'Arsenal', type: 'shot', won: false },
    { team: 'Arsenal', won: true },
    { team: 'Arsenal', type: 42, won: true },
    { team: 'Arsenal', type: 'aerial-duel', won: false }
  ];
  assert.deepEqual(teamAerialDuels(events), [{ team: 'Arsenal', won: 0, lost: 1, winRate: 0 }]);
});

test('ignores non-boolean won values', () => {
  const events = [
    { team: 'Arsenal', type: 'aerial-duel', won: true },
    { team: 'Arsenal', type: 'aerial-duel', won: 1 },
    { team: 'Arsenal', type: 'aerial-duel', won: 0 },
    { team: 'Arsenal', type: 'aerial-duel', won: 'true' },
    { team: 'Arsenal', type: 'aerial-duel', won: null },
    { team: 'Arsenal', type: 'aerial-duel' }
  ];
  assert.deepEqual(teamAerialDuels(events), [{ team: 'Arsenal', won: 1, lost: 0, winRate: 1 }]);
});

test('ignores missing or invalid team and non-object events', () => {
  const events = [
    { type: 'aerial-duel', won: true },
    { team: '', type: 'aerial-duel', won: true },
    { team: '   ', type: 'aerial-duel', won: true },
    { team: 42, type: 'aerial-duel', won: true },
    { team: null, type: 'aerial-duel', won: true },
    null,
    'aerial-duel',
    { team: 'Arsenal', type: 'aerial-duel', won: true }
  ];
  assert.deepEqual(teamAerialDuels(events), [{ team: 'Arsenal', won: 1, lost: 0, winRate: 1 }]);
});

test('sorts by winRate descending and breaks ties by team ascending', () => {
  const events = [
    { team: 'Zeta', type: 'aerial-duel', won: true },
    { team: 'Zeta', type: 'aerial-duel', won: false },
    { team: 'Alpha', type: 'aerial-duel', won: true },
    { team: 'Alpha', type: 'aerial-duel', won: false },
    { team: 'Top', type: 'aerial-duel', won: true },
    { team: 'Top', type: 'aerial-duel', won: true },
    { team: 'Bottom', type: 'aerial-duel', won: false }
  ];
  assert.deepEqual(teamAerialDuels(events), [
    { team: 'Top', won: 2, lost: 0, winRate: 1 },
    { team: 'Alpha', won: 1, lost: 1, winRate: 0.5 },
    { team: 'Zeta', won: 1, lost: 1, winRate: 0.5 },
    { team: 'Bottom', won: 0, lost: 1, winRate: 0 }
  ]);
});

test('handles empty input array', () => {
  assert.deepEqual(teamAerialDuels([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'aerial-duel', 123, true]) {
    assert.deepEqual(teamAerialDuels(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { team: 'B', type: 'aerial-duel', won: false },
    { team: 'A', type: 'aerial-duel', won: true },
    { team: 'B', type: 'aerial-duel', won: true }
  ];
  const snapshot = structuredClone(events);
  const result = teamAerialDuels(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'A', won: 1, lost: 0, winRate: 1 },
    { team: 'B', won: 1, lost: 1, winRate: 0.5 }
  ]);
});
