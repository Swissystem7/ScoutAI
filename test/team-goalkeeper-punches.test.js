'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { teamGoalkeeperPunches } = require('../src/lib/team-goalkeeper-punches.js');

test('teamGoalkeeperPunches: counts punches per team', () => {
  const events = [
    { team: 'Arsenal', type: 'goalkeeper', technique: 'punch' },
    { team: 'Arsenal', type: 'goalkeeper', technique: 'punch' },
    { team: 'Chelsea', type: 'goalkeeper', technique: 'punch' }
  ];
  assert.deepStrictEqual(teamGoalkeeperPunches(events), [
    { team: 'Arsenal', punches: 2 },
    { team: 'Chelsea', punches: 1 }
  ]);
});

test('teamGoalkeeperPunches: other techniques are ignored', () => {
  const events = [
    { team: 'Arsenal', type: 'goalkeeper', technique: 'punch' },
    { team: 'Arsenal', type: 'goalkeeper', technique: 'catch' },
    { team: 'Arsenal', type: 'goalkeeper', technique: 'save' },
    { team: 'Chelsea', type: 'goalkeeper', technique: 'catch' }
  ];
  assert.deepStrictEqual(teamGoalkeeperPunches(events), [{ team: 'Arsenal', punches: 1 }]);
});

test('teamGoalkeeperPunches: other types are ignored', () => {
  const events = [
    { team: 'Arsenal', type: 'goalkeeper', technique: 'punch' },
    { team: 'Arsenal', type: 'shot', technique: 'punch' },
    { team: 'Chelsea', type: 'pass', technique: 'punch' }
  ];
  assert.deepStrictEqual(teamGoalkeeperPunches(events), [{ team: 'Arsenal', punches: 1 }]);
});

test('teamGoalkeeperPunches: type and technique are case-insensitive', () => {
  const events = [
    { team: 'Arsenal', type: 'Goalkeeper', technique: 'Punch' },
    { team: 'Arsenal', type: 'GOALKEEPER', technique: 'PUNCH' },
    { team: 'Chelsea', type: 'gOaLkEePeR', technique: 'pUnCh' }
  ];
  assert.deepStrictEqual(teamGoalkeeperPunches(events), [
    { team: 'Arsenal', punches: 2 },
    { team: 'Chelsea', punches: 1 }
  ]);
});

test('teamGoalkeeperPunches: numeric team is normalised to string', () => {
  const events = [
    { team: 42, type: 'goalkeeper', technique: 'punch' },
    { team: 42, type: 'goalkeeper', technique: 'punch' },
    { team: '42', type: 'goalkeeper', technique: 'punch' },
    { team: 7, type: 'goalkeeper', technique: 'punch' }
  ];
  assert.deepStrictEqual(teamGoalkeeperPunches(events), [
    { team: '42', punches: 3 },
    { team: '7', punches: 1 }
  ]);
});

test('teamGoalkeeperPunches: null and non-object records are ignored', () => {
  const events = [
    null,
    undefined,
    'goalkeeper',
    42,
    true,
    { team: 'Arsenal', type: 'goalkeeper', technique: 'punch' }
  ];
  assert.deepStrictEqual(teamGoalkeeperPunches(events), [{ team: 'Arsenal', punches: 1 }]);
});

test('teamGoalkeeperPunches: team empty after trim is ignored', () => {
  const events = [
    { team: '', type: 'goalkeeper', technique: 'punch' },
    { team: '   ', type: 'goalkeeper', technique: 'punch' },
    { team: ' Arsenal ', type: 'goalkeeper', technique: 'punch' }
  ];
  assert.deepStrictEqual(teamGoalkeeperPunches(events), [{ team: 'Arsenal', punches: 1 }]);
});

test('teamGoalkeeperPunches: sorts by punches descending then team ascending', () => {
  const events = [
    { team: 'Chelsea', type: 'goalkeeper', technique: 'punch' },
    { team: 'Arsenal', type: 'goalkeeper', technique: 'punch' },
    { team: 'Liverpool', type: 'goalkeeper', technique: 'punch' },
    { team: 'Liverpool', type: 'goalkeeper', technique: 'punch' },
    { team: 'Chelsea', type: 'goalkeeper', technique: 'punch' },
    { team: 'Arsenal', type: 'goalkeeper', technique: 'punch' }
  ];
  assert.deepStrictEqual(teamGoalkeeperPunches(events), [
    { team: 'Arsenal', punches: 2 },
    { team: 'Chelsea', punches: 2 },
    { team: 'Liverpool', punches: 2 }
  ]);
});

test('teamGoalkeeperPunches: empty input returns empty array', () => {
  assert.deepStrictEqual(teamGoalkeeperPunches([]), []);
});

test('teamGoalkeeperPunches: non-array input returns empty array', () => {
  assert.deepStrictEqual(teamGoalkeeperPunches(null), []);
  assert.deepStrictEqual(teamGoalkeeperPunches(undefined), []);
  assert.deepStrictEqual(teamGoalkeeperPunches('events'), []);
  assert.deepStrictEqual(teamGoalkeeperPunches({}), []);
  assert.deepStrictEqual(teamGoalkeeperPunches(42), []);
});

test('teamGoalkeeperPunches: inputs are not mutated', () => {
  const events = [
    { team: 'Arsenal', type: 'goalkeeper', technique: 'punch' },
    { team: 'Chelsea', type: 'goalkeeper', technique: 'catch' }
  ];
  const snapshot = events.map((event) => ({ ...event }));
  const result = teamGoalkeeperPunches(events);
  assert.deepStrictEqual(events, snapshot);
  assert.deepStrictEqual(result, [{ team: 'Arsenal', punches: 1 }]);
  assert.notStrictEqual(result, events);
});
