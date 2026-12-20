const test = require('node:test');
const assert = require('node:assert/strict');
const { teamShotCounts } = require('../src/lib/team-shot-counts.js');

test('shots per team', () => {
  const events = [
    { team: 'A', type: 'Shot' },
    { team: 'B', type: 'Shot' },
    { team: 'A', type: 'Shot' }
  ];
  assert.deepStrictEqual(teamShotCounts(events), [
    { team: 'A', shots: 2 },
    { team: 'B', shots: 1 }
  ]);
});

test('non-shot events are ignored', () => {
  const events = [
    { team: 'A', type: 'Pass' },
    { team: 'A', type: 'Shot' },
    { team: 'B', type: 'Pressure' }
  ];
  assert.deepStrictEqual(teamShotCounts(events), [
    { team: 'A', shots: 1 }
  ]);
});

test('missing or empty team is ignored', () => {
  const events = [
    { type: 'Shot' },
    { team: '', type: 'Shot' },
    { team: null, type: 'Shot' },
    { team: 'A', type: 'Shot' }
  ];
  assert.deepStrictEqual(teamShotCounts(events), [
    { team: 'A', shots: 1 }
  ]);
});

test('ordering and ties', () => {
  const events = [
    { team: 'B', type: 'Shot' },
    { team: 'A', type: 'Shot' },
    { team: 'B', type: 'Shot' },
    { team: 'C', type: 'Shot' },
    { team: 'A', type: 'Shot' }
  ];
  assert.deepStrictEqual(teamShotCounts(events), [
    { team: 'A', shots: 2 },
    { team: 'B', shots: 2 },
    { team: 'C', shots: 1 }
  ]);
});

test('single team', () => {
  const events = [
    { team: 'X', type: 'Shot' },
    { team: 'X', type: 'Shot' },
    { team: 'X', type: 'Shot' }
  ];
  assert.deepStrictEqual(teamShotCounts(events), [
    { team: 'X', shots: 3 }
  ]);
});

test('empty input returns empty array', () => {
  assert.deepStrictEqual(teamShotCounts([]), []);
});

test('non-array input returns empty array', () => {
  assert.deepStrictEqual(teamShotCounts(null), []);
  assert.deepStrictEqual(teamShotCounts(undefined), []);
  assert.deepStrictEqual(teamShotCounts('not an array'), []);
  assert.deepStrictEqual(teamShotCounts({ team: 'A', type: 'Shot' }), []);
});

test('inputs are not mutated', () => {
  const events = [
    { team: 'A', type: 'Shot' },
    { team: 'B', type: 'Pass' }
  ];
  const before = JSON.stringify(events);
  teamShotCounts(events);
  assert.strictEqual(JSON.stringify(events), before);
});

test('non-object events in array are skipped', () => {
  const events = [
    'string',
    42,
    null,
    { team: 'A', type: 'Shot' }
  ];
  assert.deepStrictEqual(teamShotCounts(events), [
    { team: 'A', shots: 1 }
  ]);
});
