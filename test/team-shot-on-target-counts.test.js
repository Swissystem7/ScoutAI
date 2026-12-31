const assert = require('node:assert/strict');
const test = require('node:test');
const { teamShotOnTargetCounts } = require('../src/lib/team-shot-on-target-counts.js');

test('counts shots on target per team', () => {
  const events = [
    { team: 'Blue FC', type: 'shot-on-target' },
    { team: 'Red FC', type: 'shot-on-target' },
    { team: 'Blue FC', type: 'shot-on-target' },
    { team: 'Blue FC', type: 'shot-on-target' },
    { team: 'Red FC', type: 'shot-on-target' }
  ];

  assert.deepEqual(teamShotOnTargetCounts(events), [
    { team: 'Blue FC', shotOnTargets: 3 },
    { team: 'Red FC', shotOnTargets: 2 }
  ]);
});

test('matches the shot-on-target type case-insensitively', () => {
  const events = [
    { team: 'Blue FC', type: 'SHOT-ON-TARGET' },
    { team: 'Blue FC', type: 'Shot-On-Target' },
    { team: 'Red FC', type: 'sHoT-oN-tArGeT' }
  ];

  assert.deepEqual(teamShotOnTargetCounts(events), [
    { team: 'Blue FC', shotOnTargets: 2 },
    { team: 'Red FC', shotOnTargets: 1 }
  ]);
});

test('ignores events with other types', () => {
  const events = [
    { team: 'Blue FC', type: 'shot' },
    { team: 'Blue FC', type: 'shot-off-target' },
    { team: 'Blue FC', type: 'Pass' },
    { team: 'Red FC', type: 'shot-on-target' }
  ];

  assert.deepEqual(teamShotOnTargetCounts(events), [{ team: 'Red FC', shotOnTargets: 1 }]);
});

test('ignores events with a missing or invalid team', () => {
  const events = [
    { type: 'shot-on-target' },
    { team: undefined, type: 'shot-on-target' },
    { team: null, type: 'shot-on-target' },
    { team: '', type: 'shot-on-target' },
    { team: '   ', type: 'shot-on-target' },
    { team: 42, type: 'shot-on-target' },
    { team: 'Blue FC', type: 'shot-on-target' }
  ];

  assert.deepEqual(teamShotOnTargetCounts(events), [{ team: 'Blue FC', shotOnTargets: 1 }]);
});

test('ignores malformed events and events with an invalid type', () => {
  const events = [
    null,
    undefined,
    'shot-on-target',
    42,
    { team: 'Blue FC' },
    { team: 'Blue FC', type: null },
    { team: 'Blue FC', type: 42 },
    { team: 'Blue FC', type: 'shot-on-target' }
  ];

  assert.deepEqual(teamShotOnTargetCounts(events), [{ team: 'Blue FC', shotOnTargets: 1 }]);
});

test('sorts by shotOnTargets descending then team ascending on ties', () => {
  const events = [
    { team: 'Charlie FC', type: 'shot-on-target' },
    { team: 'Alpha FC', type: 'shot-on-target' },
    { team: 'Bravo FC', type: 'shot-on-target' },
    { team: 'Bravo FC', type: 'shot-on-target' },
    { team: 'Delta FC', type: 'shot-on-target' },
    { team: 'Delta FC', type: 'shot-on-target' }
  ];

  assert.deepEqual(teamShotOnTargetCounts(events), [
    { team: 'Bravo FC', shotOnTargets: 2 },
    { team: 'Delta FC', shotOnTargets: 2 },
    { team: 'Alpha FC', shotOnTargets: 1 },
    { team: 'Charlie FC', shotOnTargets: 1 }
  ]);
});

test('returns an empty array for empty input', () => {
  assert.deepEqual(teamShotOnTargetCounts([]), []);
});

test('returns an empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(teamShotOnTargetCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ team: 'Red FC', type: 'shot-on-target' }),
    Object.freeze({ team: 'Blue FC', type: 'Shot-On-Target' }),
    Object.freeze({ team: 'Red FC', type: 'Pass' })
  ];
  const snapshot = events.map((event) => ({ ...event }));
  Object.freeze(events);

  const result = teamShotOnTargetCounts(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Blue FC', shotOnTargets: 1 },
    { team: 'Red FC', shotOnTargets: 1 }
  ]);
});
