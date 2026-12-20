const assert = require('node:assert/strict');
const test = require('node:test');
const { teamPressureCounts } = require('../src/lib/team-pressure-counts.js');

test('counts pressures per team', () => {
  const events = [
    { team: 'Arsenal', type: 'Pressure' },
    { team: 'Arsenal', type: 'Pressure' },
    { team: 'Chelsea', type: 'Pressure' }
  ];
  assert.deepEqual(teamPressureCounts(events), [
    { team: 'Arsenal', pressures: 2 },
    { team: 'Chelsea', pressures: 1 }
  ]);
});

test('ignores non-pressure events', () => {
  const events = [
    { team: 'Arsenal', type: 'Pass' },
    { team: 'Arsenal', type: 'Shot' },
    { team: 'Arsenal', type: 'Pressure' }
  ];
  assert.deepEqual(teamPressureCounts(events), [
    { team: 'Arsenal', pressures: 1 }
  ]);
});

test('ignores missing or empty team', () => {
  const events = [
    { type: 'Pressure' },
    { team: undefined, type: 'Pressure' },
    { team: null, type: 'Pressure' },
    { team: '', type: 'Pressure' },
    { team: 'Arsenal', type: 'Pressure' }
  ];
  assert.deepEqual(teamPressureCounts(events), [
    { team: 'Arsenal', pressures: 1 }
  ]);
});

test('ordering and ties', () => {
  const events = [
    { team: 'Chelsea', type: 'Pressure' },
    { team: 'Arsenal', type: 'Pressure' },
    { team: 'Arsenal', type: 'Pressure' },
    { team: 'Chelsea', type: 'Pressure' }
  ];
  assert.deepEqual(teamPressureCounts(events), [
    { team: 'Arsenal', pressures: 2 },
    { team: 'Chelsea', pressures: 2 }
  ]);
});

test('single team', () => {
  const events = [
    { team: 'Liverpool', type: 'Pressure' },
    { team: 'Liverpool', type: 'Pressure' }
  ];
  assert.deepEqual(teamPressureCounts(events), [
    { team: 'Liverpool', pressures: 2 }
  ]);
});

test('empty input', () => {
  assert.deepEqual(teamPressureCounts([]), []);
});

test('non-array input returns empty array', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(teamPressureCounts(input), []);
  }
});

test('inputs not mutated', () => {
  const events = [
    { team: 'Arsenal', type: 'Pressure' },
    { team: 'Chelsea', type: 'Pass' }
  ];
  const snapshot = structuredClone(events);
  teamPressureCounts(events);
  assert.deepEqual(events, snapshot);
});
