const assert = require('node:assert/strict');
const test = require('node:test');
const SM = require('../src/lib/substitution-minutes.js');

test('minutes collected correctly for substitution events', () => {
  const events = [
    { team: { name: 'Team A' }, type: { name: 'Substitution' }, minute: 45 },
    { team: { name: 'Team A' }, type: { name: 'Substitution' }, minute: 70 },
    { team: { name: 'Team B' }, type: { name: 'Substitution' }, minute: 60 }
  ];
  const res = SM.substitutionMinutes(events);
  assert.equal(res.length, 2);
  assert.equal(res[0].team, 'Team A');
  assert.equal(res[0].substitutions, 2);
  assert.deepEqual(res[0].minutes, [45, 70]);
  assert.equal(res[1].team, 'Team B');
  assert.equal(res[1].substitutions, 1);
  assert.deepEqual(res[1].minutes, [60]);
});

test('minutes are sorted ascending within each team', () => {
  const events = [
    { team: 'Team A', type: 'Substitution', minute: 85 },
    { team: 'Team A', type: 'Substitution', minute: 46 },
    { team: 'Team A', type: 'Substitution', minute: 60 }
  ];
  const res = SM.substitutionMinutes(events);
  assert.deepEqual(res[0].minutes, [46, 60, 85]);
});

test('substitutions count matches the number of collected minutes', () => {
  const events = [
    { team: 'Team X', type: 'Substitution', minute: 15 },
    { team: 'Team X', type: 'Substitution', minute: 30 },
    { team: 'Team X', type: 'Substitution', minute: 75 },
    { team: 'Team X', type: 'Shot', minute: 50 }
  ];
  const res = SM.substitutionMinutes(events);
  assert.equal(res[0].substitutions, 3);
  assert.equal(res[0].minutes.length, 3);
});

test('several teams are sorted alphabetically by team name ascending', () => {
  const events = [
    { team: 'Zeta FC', type: 'Substitution', minute: 90 },
    { team: 'Alpha FC', type: 'Substitution', minute: 45 },
    { team: 'Beta FC', type: 'Substitution', minute: 60 }
  ];
  const res = SM.substitutionMinutes(events);
  assert.deepEqual(
    res.map((r) => r.team),
    ['Alpha FC', 'Beta FC', 'Zeta FC']
  );
});

test('missing or empty team is ignored', () => {
  const events = [
    { team: '', type: 'Substitution', minute: 45 },
    { type: 'Substitution', minute: 50 },
    { team: null, type: 'Substitution', minute: 55 },
    { team: 'Valid Team', type: 'Substitution', minute: 60 }
  ];
  const res = SM.substitutionMinutes(events);
  assert.equal(res.length, 1);
  assert.equal(res[0].team, 'Valid Team');
  assert.deepEqual(res[0].minutes, [60]);
});

test('invalid, non-finite, or missing minute is ignored', () => {
  const events = [
    { team: 'Team A', type: 'Substitution', minute: '45' },
    { team: 'Team A', type: 'Substitution', minute: Number.NaN },
    { team: 'Team A', type: 'Substitution', minute: Number.POSITIVE_INFINITY },
    { team: 'Team A', type: 'Substitution', minute: null },
    { team: 'Team A', type: 'Substitution' },
    { team: 'Team A', type: 'Substitution', minute: 75 }
  ];
  const res = SM.substitutionMinutes(events);
  assert.equal(res.length, 1);
  assert.deepEqual(res[0].minutes, [75]);
});

test('non-array input returns empty array without throwing', () => {
  for (const input of [undefined, null, {}, 'string', 123, true]) {
    assert.deepEqual(SM.substitutionMinutes(input), []);
  }
});

test('input events array and objects are not mutated', () => {
  const events = [
    { team: 'Team A', type: 'Substitution', minute: 80 },
    { team: 'Team A', type: 'Substitution', minute: 60 }
  ];
  const clone = JSON.parse(JSON.stringify(events));
  SM.substitutionMinutes(events);
  assert.deepEqual(events, clone);
});
