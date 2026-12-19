const test = require('node:test');
const assert = require('node:assert/strict');

const { teamThrowInCounts } = require('../src/lib/team-throw-in-counts');

test('basic counting per team', () => {
  const events = [
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, passType: 'Throw-in' },
    { type: { name: 'Pass' }, team: { name: 'Beta' }, passType: 'Throw-in' },
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, passType: 'Throw-in' }
  ];
  const expected = [
    { team: 'Alpha', throwIns: 2 },
    { team: 'Beta', throwIns: 1 }
  ];
  assert.deepStrictEqual(teamThrowInCounts(events), expected);
});

test('ignores non‑throw‑in pass types', () => {
  const events = [
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, passType: 'Cross' },
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, passType: 'Throw-in' }
  ];
  const expected = [{ team: 'Alpha', throwIns: 1 }];
  assert.deepStrictEqual(teamThrowInCounts(events), expected);
});

test('ignores events that are not passes', () => {
  const events = [
    { type: { name: 'Shot' }, team: { name: 'Alpha' }, passType: 'Throw-in' },
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, passType: 'Throw-in' }
  ];
  const expected = [{ team: 'Alpha', throwIns: 1 }];
  assert.deepStrictEqual(teamThrowInCounts(events), expected);
});

test('ignores events with missing or empty team', () => {
  const events = [
    { type: { name: 'Pass' }, passType: 'Throw-in' }, // no team
    { type: { name: 'Pass' }, team: { name: '' }, passType: 'Throw-in' }, // empty name
    { type: { name: 'Pass' }, team: { name: 'Gamma' }, passType: 'Throw-in' }
  ];
  const expected = [{ team: 'Gamma', throwIns: 1 }];
  assert.deepStrictEqual(teamThrowInCounts(events), expected);
});

test('sorting: descending by count then alphabetical', () => {
  const events = [
    { type: { name: 'Pass' }, team: { name: 'Beta' }, passType: 'Throw-in' },
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, passType: 'Throw-in' },
    { type: { name: 'Pass' }, team: { name: 'Beta' }, passType: 'Throw-in' },
    { type: { name: 'Pass' }, team: { name: 'Alpha' }, passType: 'Throw-in' },
    { type: { name: 'Pass' }, team: { name: 'Gamma' }, passType: 'Throw-in' }
  ];
  // Alpha and Beta both have 2, Gamma has 1
  const expected = [
    { team: 'Alpha', throwIns: 2 },
    { team: 'Beta', throwIns: 2 },
    { team: 'Gamma', throwIns: 1 }
  ];
  assert.deepStrictEqual(teamThrowInCounts(events), expected);
});

test('empty array returns empty result', () => {
  assert.deepStrictEqual(teamThrowInCounts([]), []);
});

test('non‑array input returns empty result', () => {
  assert.deepStrictEqual(teamThrowInCounts(null), []);
  assert.deepStrictEqual(teamThrowInCounts({}), []);
});

test('function does not mutate the input array', () => {
  const events = [
    { type: { name: 'Pass' }, team: { name: 'Delta' }, passType: 'Throw-in' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamThrowInCounts(events);
  assert.deepStrictEqual(events, copy);
});
