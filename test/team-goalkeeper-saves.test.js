'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { teamGoalkeeperSaves } = require('../src/lib/team-goalkeeper-saves.js');

test('counts saves per team', () => {
  const events = [
    { team: 'Arsenal', type: 'save' },
    { team: 'Barcelona', type: 'save' },
    { team: 'Arsenal', type: 'save' },
    { team: 'Arsenal', type: 'save' }
  ];

  assert.deepEqual(teamGoalkeeperSaves(events), [
    { team: 'Arsenal', saves: 3 },
    { team: 'Barcelona', saves: 1 }
  ]);
});

test('counts save type case-insensitively', () => {
  const events = [
    { team: 'Arsenal', type: 'Save' },
    { team: 'Arsenal', type: 'SAVE' },
    { team: 'Arsenal', type: 'sAvE' },
    { team: 'Barcelona', type: 'save' }
  ];

  assert.deepEqual(teamGoalkeeperSaves(events), [
    { team: 'Arsenal', saves: 3 },
    { team: 'Barcelona', saves: 1 }
  ]);
});

test('ignores other types', () => {
  const events = [
    { team: 'Arsenal', type: 'save' },
    { team: 'Arsenal', type: 'shot' },
    { team: 'Arsenal', type: 'pass' },
    { team: 'Barcelona', type: 'foul' },
    { team: 'Barcelona', type: 'saves' }
  ];

  assert.deepEqual(teamGoalkeeperSaves(events), [{ team: 'Arsenal', saves: 1 }]);
});

test('ignores events with missing team', () => {
  const events = [
    { team: 'Arsenal', type: 'save' },
    { type: 'save' },
    { team: '', type: 'save' },
    { team: '   ', type: 'save' },
    { team: null, type: 'save' },
    { team: 42, type: 'save' },
    null,
    undefined,
    'save'
  ];

  assert.deepEqual(teamGoalkeeperSaves(events), [{ team: 'Arsenal', saves: 1 }]);
});

test('ignores events with missing or non-string type', () => {
  const events = [
    { team: 'Arsenal', type: 'save' },
    { team: 'Arsenal' },
    { team: 'Barcelona', type: null },
    { team: 'Barcelona', type: 42 },
    { team: 'Barcelona', type: { name: 'save' } }
  ];

  assert.deepEqual(teamGoalkeeperSaves(events), [{ team: 'Arsenal', saves: 1 }]);
});

test('orders by saves descending and breaks ties by team ascending', () => {
  const events = [
    { team: 'Valencia', type: 'save' },
    { team: 'Arsenal', type: 'save' },
    { team: 'Milan', type: 'save' },
    { team: 'Valencia', type: 'save' },
    { team: 'Arsenal', type: 'save' },
    { team: 'Milan', type: 'save' },
    { team: 'Milan', type: 'save' }
  ];

  assert.deepEqual(teamGoalkeeperSaves(events), [
    { team: 'Milan', saves: 3 },
    { team: 'Arsenal', saves: 2 },
    { team: 'Valencia', saves: 2 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(teamGoalkeeperSaves([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(teamGoalkeeperSaves(null), []);
  assert.deepEqual(teamGoalkeeperSaves(undefined), []);
  assert.deepEqual(teamGoalkeeperSaves({}), []);
  assert.deepEqual(teamGoalkeeperSaves('events'), []);
  assert.deepEqual(teamGoalkeeperSaves(123), []);
  assert.deepEqual(teamGoalkeeperSaves(true), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ team: 'Barcelona', type: 'save' }),
    Object.freeze({ team: 'Arsenal', type: 'Save' }),
    Object.freeze({ team: 'Arsenal', type: 'shot' })
  ];
  Object.freeze(events);

  const snapshot = structuredClone(events);
  const result = teamGoalkeeperSaves(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Arsenal', saves: 1 },
    { team: 'Barcelona', saves: 1 }
  ]);
});
