'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const { teamPassesIntoBox } = require('../src/lib/team-passes-into-box');

test('counts passes ending in the box per team', () => {
  const events = [
    { team: 'Alpha', type: 'pass', endX: 110, endY: 40 },
    { team: 'Alpha', type: 'pass', endX: 105, endY: 30 },
    { team: 'Beta', type: 'pass', endX: 115, endY: 50 },
    { team: 'Beta', type: 'shot', endX: 115, endY: 50 }
  ];
  assert.deepEqual(teamPassesIntoBox(events), [
    { team: 'Alpha', passesIntoBox: 2 },
    { team: 'Beta', passesIntoBox: 1 }
  ]);
});

test('includes boundary coordinates 102, 18 and 62', () => {
  const events = [
    { team: 'Alpha', type: 'pass', endX: 102, endY: 18 },
    { team: 'Alpha', type: 'pass', endX: 102, endY: 62 },
    { team: 'Alpha', type: 'pass', endX: 102, endY: 40 }
  ];
  assert.deepEqual(teamPassesIntoBox(events), [{ team: 'Alpha', passesIntoBox: 3 }]);
});

test('ignores a pass outside the box', () => {
  const events = [
    { team: 'Alpha', type: 'pass', endX: 101.9, endY: 40 },
    { team: 'Alpha', type: 'pass', endX: 110, endY: 17.9 },
    { team: 'Alpha', type: 'pass', endX: 110, endY: 62.1 },
    { team: 'Alpha', type: 'pass', endX: 110, endY: 40 }
  ];
  assert.deepEqual(teamPassesIntoBox(events), [{ team: 'Alpha', passesIntoBox: 1 }]);
});

test('ignores non-pass types and matches pass case-insensitively', () => {
  const events = [
    { team: 'Alpha', type: 'shot', endX: 110, endY: 40 },
    { team: 'Alpha', type: 'Pass', endX: 110, endY: 40 },
    { team: 'Alpha', type: 'PASS', endX: 110, endY: 40 },
    { team: 'Alpha', type: 42, endX: 110, endY: 40 }
  ];
  assert.deepEqual(teamPassesIntoBox(events), [{ team: 'Alpha', passesIntoBox: 2 }]);
});

test('ignores non-finite coordinates', () => {
  const events = [
    { team: 'Alpha', type: 'pass', endX: Number.NaN, endY: 40 },
    { team: 'Alpha', type: 'pass', endX: 110, endY: Number.POSITIVE_INFINITY },
    { team: 'Alpha', type: 'pass', endX: '110', endY: 40 },
    { team: 'Alpha', type: 'pass', endY: 40 },
    { team: 'Alpha', type: 'pass', endX: 110, endY: 40 }
  ];
  assert.deepEqual(teamPassesIntoBox(events), [{ team: 'Alpha', passesIntoBox: 1 }]);
});

test('normalises numeric team values', () => {
  const events = [
    { team: 7, type: 'pass', endX: 110, endY: 40 },
    { team: '7', type: 'pass', endX: 110, endY: 40 },
    { team: '  Beta  ', type: 'pass', endX: 110, endY: 40 }
  ];
  assert.deepEqual(teamPassesIntoBox(events), [
    { team: '7', passesIntoBox: 2 },
    { team: 'Beta', passesIntoBox: 1 }
  ]);
});

test('ignores null and non-object records', () => {
  const events = [
    null,
    undefined,
    'pass',
    42,
    true,
    { team: 'Alpha', type: 'pass', endX: 110, endY: 40 }
  ];
  assert.deepEqual(teamPassesIntoBox(events), [{ team: 'Alpha', passesIntoBox: 1 }]);
});

test('ignores a team that is empty after trim', () => {
  const events = [
    { team: '', type: 'pass', endX: 110, endY: 40 },
    { team: '   ', type: 'pass', endX: 110, endY: 40 },
    { team: null, type: 'pass', endX: 110, endY: 40 },
    { team: Number.NaN, type: 'pass', endX: 110, endY: 40 },
    { team: 'Alpha', type: 'pass', endX: 110, endY: 40 }
  ];
  assert.deepEqual(teamPassesIntoBox(events), [{ team: 'Alpha', passesIntoBox: 1 }]);
});

test('sorts by passesIntoBox descending, then team ascending', () => {
  const events = [
    { team: 'Beta', type: 'pass', endX: 110, endY: 40 },
    { team: 'Alpha', type: 'pass', endX: 110, endY: 40 },
    { team: 'Gamma', type: 'pass', endX: 110, endY: 40 },
    { team: 'Gamma', type: 'pass', endX: 111, endY: 41 },
    { team: 'Beta', type: 'pass', endX: 111, endY: 41 }
  ];
  assert.deepEqual(teamPassesIntoBox(events), [
    { team: 'Beta', passesIntoBox: 2 },
    { team: 'Gamma', passesIntoBox: 2 },
    { team: 'Alpha', passesIntoBox: 1 }
  ]);
});

test('returns an empty array for empty input', () => {
  assert.deepEqual(teamPassesIntoBox([]), []);
});

test('returns an empty array for non-array input', () => {
  assert.deepEqual(teamPassesIntoBox(null), []);
  assert.deepEqual(teamPassesIntoBox(undefined), []);
  assert.deepEqual(teamPassesIntoBox('events'), []);
  assert.deepEqual(teamPassesIntoBox({}), []);
});

test('does not mutate the input', () => {
  const events = [
    { team: 'Alpha', type: 'pass', endX: 110, endY: 40 },
    { team: 'Beta', type: 'pass', endX: 90, endY: 40 }
  ];
  const snapshot = JSON.parse(JSON.stringify(events));
  teamPassesIntoBox(events);
  assert.deepEqual(events, snapshot);
});
