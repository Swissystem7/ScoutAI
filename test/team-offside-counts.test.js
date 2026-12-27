import test from 'node:test';
import assert from 'node:assert/strict';
import { teamOffsideCounts } from '../src/lib/team-offside-counts.js';

function cloneDeep(arr) {
  return JSON.parse(JSON.stringify(arr));
}

test('counts offsides per team', () => {
  const events = [
    { team: 'Alpha', type: 'Offside' },
    { team: 'Beta', type: 'Offside' },
    { team: 'Alpha', type: 'Offside' }
  ];
  const result = teamOffsideCounts(events);
  assert.deepEqual(result, [
    { team: 'Alpha', offsides: 2 },
    { team: 'Beta', offsides: 1 }
  ]);
});

test('ignores non-Offside types', () => {
  const events = [
    { team: 'Alpha', type: 'Shot' },
    { team: 'Beta', type: 'Pass' },
    { team: 'Gamma', type: 'Offside' }
  ];
  const result = teamOffsideCounts(events);
  assert.deepEqual(result, [{ team: 'Gamma', offsides: 1 }]);
});

test('ignores events with missing or empty team', () => {
  const events = [
    { type: 'Offside' },
    { team: '', type: 'Offside' },
    { team: null, type: 'Offside' },
    { team: 'Delta', type: 'Offside' }
  ];
  const result = teamOffsideCounts(events);
  assert.deepEqual(result, [{ team: 'Delta', offsides: 1 }]);
});

test('sorts by offsides descending then team ascending', () => {
  const events = [
    { team: 'Zeta', type: 'Offside' },
    { team: 'Alpha', type: 'Offside' },
    { team: 'Alpha', type: 'Offside' },
    { team: 'Beta', type: 'Offside' },
    { team: 'Beta', type: 'Offside' }
  ];
  const result = teamOffsideCounts(events);
  assert.deepEqual(result, [
    { team: 'Alpha', offsides: 2 },
    { team: 'Beta', offsides: 2 },
    { team: 'Zeta', offsides: 1 }
  ]);
});

test('ties are ordered by team name ascending', () => {
  const events = [
    { team: 'Bravo', type: 'Offside' },
    { team: 'Alpha', type: 'Offside' }
  ];
  const result = teamOffsideCounts(events);
  assert.deepEqual(result, [
    { team: 'Alpha', offsides: 1 },
    { team: 'Bravo', offsides: 1 }
  ]);
});

test('handles single team correctly', () => {
  const events = [
    { team: 'Alpha', type: 'Offside' },
    { team: 'Alpha', type: 'Offside' }
  ];
  const result = teamOffsideCounts(events);
  assert.deepEqual(result, [{ team: 'Alpha', offsides: 2 }]);
});

test('empty array returns empty result', () => {
  const result = teamOffsideCounts([]);
  assert.deepEqual(result, []);
});

test('non-array input returns empty result', () => {
  assert.deepEqual(teamOffsideCounts(null), []);
  assert.deepEqual(teamOffsideCounts(undefined), []);
  assert.deepEqual(teamOffsideCounts({}), []);
});

test('function does not mutate the input array', () => {
  const events = [
    { team: 'Alpha', type: 'Offside' },
    { team: 'Beta', type: 'Offside' }
  ];
  const before = cloneDeep(events);
  teamOffsideCounts(events);
  assert.deepEqual(events, before);
});
