const test = require('node:test');
const assert = require('node:assert/strict');
const { teamHeaderCounts } = require('../src/lib/team-header-counts');

test('headed shots per team', () => {
  const events = [
    { type: { name: 'Shot' }, team: { name: 'Team A' }, shot: { body_part: { name: 'Head' } } },
    { type: { name: 'Shot' }, team: { name: 'Team A' }, shot: { body_part: { name: 'Head' } } },
    { type: { name: 'Shot' }, team: { name: 'Team B' }, shot: { body_part: { name: 'Head' } } }
  ];
  const res = teamHeaderCounts(events);
  assert.deepEqual(res, [
    { team: 'Team A', headers: 2 },
    { team: 'Team B', headers: 1 }
  ]);
});

test('non-shot ignored', () => {
  const events = [
    { type: { name: 'Pass' }, team: { name: 'Team A' }, shot: { body_part: { name: 'Head' } } }
  ];
  const res = teamHeaderCounts(events);
  assert.deepEqual(res, []);
});

test('non-head shot ignored', () => {
  const events = [
    { type: { name: 'Shot' }, team: { name: 'Team A' }, shot: { body_part: { name: 'Foot' } } }
  ];
  const res = teamHeaderCounts(events);
  assert.deepEqual(res, []);
});

test('missing team ignored', () => {
  const events = [
    { type: { name: 'Shot' }, team: null, shot: { body_part: { name: 'Head' } } },
    { type: { name: 'Shot' }, shot: { body_part: { name: 'Head' } } }
  ];
  const res = teamHeaderCounts(events);
  assert.deepEqual(res, []);
});

test('ordering and ties', () => {
  const events = [
    { type: 'Shot', team: 'B Team', bodyPart: 'Head' },
    { type: 'Shot', team: 'A Team', bodyPart: 'Head' },
    { type: 'Shot', team: 'C Team', bodyPart: 'Head' },
    { type: 'Shot', team: 'A Team', bodyPart: 'Head' }
  ];
  const res = teamHeaderCounts(events);
  assert.deepEqual(res, [
    { team: 'A Team', headers: 2 },
    { team: 'B Team', headers: 1 },
    { team: 'C Team', headers: 1 }
  ]);
});

test('empty input', () => {
  const res = teamHeaderCounts([]);
  assert.deepEqual(res, []);
});

test('non-array input', () => {
  assert.deepEqual(teamHeaderCounts(null), []);
  assert.deepEqual(teamHeaderCounts(undefined), []);
  assert.deepEqual(teamHeaderCounts({}), []);
  assert.deepEqual(teamHeaderCounts('string'), []);
});

test('inputs not mutated', () => {
  const events = [
    { type: { name: 'Shot' }, team: { name: 'Team A' }, shot: { body_part: { name: 'Head' } } }
  ];
  const clone = JSON.parse(JSON.stringify(events));
  teamHeaderCounts(events);
  assert.deepEqual(events, clone);
});
