const test = require('node:test');
const assert = require('node:assert/strict');
const { teamMiscontrolCounts } = require('../src/lib/team-miscontrol-counts');

test('basic counting per team', () => {
  const events = [
    { team: 'A', type: 'Miscontrol' },
    { team: 'B', type: 'Miscontrol' },
    { team: 'A', type: 'Miscontrol' },
    { team: 'A', type: 'Shot' }
  ];
  const result = teamMiscontrolCounts(events);
  assert.deepStrictEqual(result, [
    { team: 'A', miscontrols: 2 },
    { team: 'B', miscontrols: 1 }
  ]);
});

test('ignores non‑miscontrol types', () => {
  const events = [
    { team: 'A', type: 'Shot' },
    { team: 'B', type: 'Pass' }
  ];
  assert.deepStrictEqual(teamMiscontrolCounts(events), []);
});

test('ignores events without a valid team', () => {
  const events = [
    { team: '', type: 'Miscontrol' },
    { type: 'Miscontrol' },
    { team: null, type: 'Miscontrol' }
  ];
  assert.deepStrictEqual(teamMiscontrolCounts(events), []);
});

test('sorting by count descending then team name ascending', () => {
  const events = [
    { team: 'B', type: 'Miscontrol' },
    { team: 'A', type: 'Miscontrol' },
    { team: 'C', type: 'Miscontrol' },
    { team: 'A', type: 'Miscontrol' },
    { team: 'B', type: 'Miscontrol' }
  ];
  const result = teamMiscontrolCounts(events);
  // A and B both have 2, should be alphabetical A then B, then C with 1
  assert.deepStrictEqual(result, [
    { team: 'A', miscontrols: 2 },
    { team: 'B', miscontrols: 2 },
    { team: 'C', miscontrols: 1 }
  ]);
});

test('single team', () => {
  const events = [
    { team: 'Solo', type: 'Miscontrol' },
    { team: 'Solo', type: 'Miscontrol' }
  ];
  assert.deepStrictEqual(teamMiscontrolCounts(events), [
    { team: 'Solo', miscontrols: 2 }
  ]);
});

test('empty input array returns empty array', () => {
  assert.deepStrictEqual(teamMiscontrolCounts([]), []);
});

test('non‑array input returns empty array', () => {
  assert.deepStrictEqual(teamMiscontrolCounts(null), []);
  assert.deepStrictEqual(teamMiscontrolCounts({}), []);
});

test('does not mutate the input array', () => {
  const events = [
    { team: 'A', type: 'Miscontrol' },
    { team: 'B', type: 'Miscontrol' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamMiscontrolCounts(events);
  assert.deepStrictEqual(events, copy);
});
