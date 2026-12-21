const assert = require('node:assert/strict');
const test = require('node:test');
const { teamKeyPasses } = require('../src/lib/team-key-passes.js');

test('counts key passes per team correctly', () => {
  const events = [
    { team: 'Blue FC', type: 'pass', keyPass: true },
    { team: 'Red United', type: 'Pass', keyPass: true },
    { team: 'Blue FC', type: 'Pass', keyPass: true },
    { team: 'Blue FC', type: 'PASS', keyPass: true }
  ];
  assert.deepEqual(teamKeyPasses(events), [
    { team: 'Blue FC', keyPasses: 3 },
    { team: 'Red United', keyPasses: 1 }
  ]);
});

test('passes without keyPass set to true are not counted', () => {
  const events = [
    { team: 'Blue FC', type: 'pass' },
    { team: 'Blue FC', type: 'pass', keyPass: false },
    { team: 'Blue FC', type: 'pass', keyPass: null },
    { team: 'Blue FC', type: 'pass', keyPass: 1 },
    { team: 'Blue FC', type: 'pass', keyPass: 'true' }
  ];
  assert.deepEqual(teamKeyPasses(events), []);
});

test('keyPass false or other non-true values are not counted', () => {
  const events = [
    { team: 'Blue FC', type: 'Pass', keyPass: false },
    { team: 'Blue FC', type: 'Pass', keyPass: undefined },
    { team: 'Red United', type: 'Pass', keyPass: 0 }
  ];
  assert.deepEqual(teamKeyPasses(events), []);
});

test('type matching is case-insensitive', () => {
  const events = [
    { team: 'Team A', type: 'pass', keyPass: true },
    { team: 'Team A', type: 'Pass', keyPass: true },
    { team: 'Team A', type: 'PASS', keyPass: true },
    { team: 'Team B', type: 'pAsS', keyPass: true }
  ];
  assert.deepEqual(teamKeyPasses(events), [
    { team: 'Team A', keyPasses: 3 },
    { team: 'Team B', keyPasses: 1 }
  ]);
});

test('other event types are ignored even if keyPass is true', () => {
  const events = [
    { team: 'Blue FC', type: 'Shot', keyPass: true },
    { team: 'Blue FC', type: 'Pressure', keyPass: true },
    { team: 'Blue FC', type: 'Foul', keyPass: true },
    { team: 'Blue FC', type: 'Pass', keyPass: true }
  ];
  assert.deepEqual(teamKeyPasses(events), [
    { team: 'Blue FC', keyPasses: 1 }
  ]);
});

test('missing or invalid team is ignored', () => {
  const events = [
    { type: 'Pass', keyPass: true },
    { team: '', type: 'Pass', keyPass: true },
    { team: '   ', type: 'Pass', keyPass: true },
    { team: null, type: 'Pass', keyPass: true },
    { team: 123, type: 'Pass', keyPass: true },
    { team: 'Valid FC', type: 'Pass', keyPass: true }
  ];
  assert.deepEqual(teamKeyPasses(events), [
    { team: 'Valid FC', keyPasses: 1 }
  ]);
});

test('ordering by keyPasses descending and team name ascending ties', () => {
  const events = [
    { team: 'Valencia', type: 'Pass', keyPass: true },
    { team: 'Arsenal', type: 'Pass', keyPass: true },
    { team: 'Milan', type: 'Pass', keyPass: true },
    { team: 'Arsenal', type: 'Pass', keyPass: true },
    { team: 'Milan', type: 'Pass', keyPass: true },
    { team: 'Gamma', type: 'Pass', keyPass: true },
    { team: 'Gamma', type: 'Pass', keyPass: true },
    { team: 'Gamma', type: 'Pass', keyPass: true }
  ];
  assert.deepEqual(teamKeyPasses(events), [
    { team: 'Gamma', keyPasses: 3 },
    { team: 'Arsenal', keyPasses: 2 },
    { team: 'Milan', keyPasses: 2 },
    { team: 'Valencia', keyPasses: 1 }
  ]);
});

test('empty input returns empty array', () => {
  assert.deepEqual(teamKeyPasses([]), []);
});

test('non-array input returns empty array', () => {
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(teamKeyPasses(input), []);
  }
});

test('inputs are not mutated', () => {
  const events = [
    Object.freeze({ team: 'Blue FC', type: 'Pass', keyPass: true }),
    Object.freeze({ team: 'Red United', type: 'Pass', keyPass: true })
  ];
  Object.freeze(events);
  const snapshot = JSON.parse(JSON.stringify(events));
  teamKeyPasses(events);
  assert.deepEqual(events, snapshot);
});
