const assert = require('node:assert/strict');
const test = require('node:test');
const { teamBallRecoveryCounts } = require('../src/lib/team-ball-recovery-counts.js');

test('counts ball recoveries per team', () => {
  const events = [
    { team: 'Blue FC', type: 'Ball Recovery' },
    { team: 'Red United', type: 'Ball Recovery' },
    { team: 'Blue FC', type: 'Ball Recovery' },
    { team: 'Blue FC', type: 'Ball Recovery' }
  ];
  assert.deepEqual(teamBallRecoveryCounts(events), [
    { team: 'Blue FC', recoveries: 3 },
    { team: 'Red United', recoveries: 1 }
  ]);
});

test('non-recovery events are ignored', () => {
  const events = [
    { team: 'Blue FC', type: 'Ball Recovery' },
    { team: 'Blue FC', type: 'Pass' },
    { team: 'Blue FC', type: 'Shot' },
    { team: 'Red United', type: 'Pressure' },
    { team: 'Red United', type: 'Foul Committed' }
  ];
  assert.deepEqual(teamBallRecoveryCounts(events), [{ team: 'Blue FC', recoveries: 1 }]);
});

test('missing or empty team ignored', () => {
  const events = [
    null,
    undefined,
    'not an event',
    { type: 'Ball Recovery' },
    { team: '', type: 'Ball Recovery' },
    { team: '   ', type: 'Ball Recovery' },
    { team: null, type: 'Ball Recovery' },
    { team: 42, type: 'Ball Recovery' },
    { team: 'Blue FC', type: 'Ball Recovery' }
  ];
  assert.deepEqual(teamBallRecoveryCounts(events), [{ team: 'Blue FC', recoveries: 1 }]);
});

test('ordering by recoveries descending and ties by team name ascending', () => {
  const events = [
    { team: 'Valencia', type: 'Ball Recovery' },
    { team: 'Arsenal', type: 'Ball Recovery' },
    { team: 'Milan', type: 'Ball Recovery' },
    { team: 'Valencia', type: 'Ball Recovery' },
    { team: 'Arsenal', type: 'Ball Recovery' },
    { team: 'Milan', type: 'Ball Recovery' },
    { team: 'Gamma', type: 'Ball Recovery' },
    { team: 'Gamma', type: 'Ball Recovery' },
    { team: 'Gamma', type: 'Ball Recovery' }
  ];
  assert.deepEqual(teamBallRecoveryCounts(events), [
    { team: 'Gamma', recoveries: 3 },
    { team: 'Arsenal', recoveries: 2 },
    { team: 'Milan', recoveries: 2 },
    { team: 'Valencia', recoveries: 2 }
  ]);
});

test('empty input array returns empty array', () => {
  assert.deepEqual(teamBallRecoveryCounts([]), []);
});

test('non-array input returns empty array', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(teamBallRecoveryCounts(input), []);
  }
});

test('inputs not mutated', () => {
  const events = [
    Object.freeze({ team: 'Red United', type: 'Ball Recovery' }),
    Object.freeze({ team: 'Blue FC', type: 'Ball Recovery' }),
    Object.freeze({ team: 'Blue FC', type: 'Ball Recovery' })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = teamBallRecoveryCounts(events);
  assert.deepEqual(result, [
    { team: 'Blue FC', recoveries: 2 },
    { team: 'Red United', recoveries: 1 }
  ]);
  assert.deepEqual(events, snapshot);
});

test('supports team objects with name property', () => {
  const events = [
    { team: { name: 'Blue FC' }, type: 'Ball Recovery' },
    { team: { name: 'Blue FC' }, type: 'Ball Recovery' },
    { team: { name: 'Red United' }, type: 'Ball Recovery' }
  ];
  assert.deepEqual(teamBallRecoveryCounts(events), [
    { team: 'Blue FC', recoveries: 2 },
    { team: 'Red United', recoveries: 1 }
  ]);
});
