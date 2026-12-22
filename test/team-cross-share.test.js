'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { teamCrossShare } = require('../src/lib/team-cross-share.js');

test('teamCrossShare: computes cross share per team rounded to 3 decimals', () => {
  const events = [
    { team: 'Arsenal', type: 'pass', cross: true },
    { team: 'Arsenal', type: 'Pass', cross: false },
    { team: 'Arsenal', type: 'PASS', cross: false },
    { team: 'Barcelona', type: 'pass', cross: true },
    { team: 'Barcelona', type: 'pass', cross: true },
    { team: 'Chelsea', type: 'pass', cross: false }
  ];

  assert.deepStrictEqual(teamCrossShare(events), [
    { team: 'Barcelona', passes: 2, crosses: 2, crossShare: 1 },
    { team: 'Arsenal', passes: 3, crosses: 1, crossShare: 0.333 },
    { team: 'Chelsea', passes: 1, crosses: 0, crossShare: 0 }
  ]);
});

test('teamCrossShare: non-boolean cross values are counted as not a cross', () => {
  const events = [
    { team: 'Alpha', type: 'pass', cross: true },
    { team: 'Alpha', type: 'pass', cross: 'true' },
    { team: 'Alpha', type: 'pass', cross: 1 },
    { team: 'Alpha', type: 'pass', cross: null },
    { team: 'Alpha', type: 'pass' }
  ];

  assert.deepStrictEqual(teamCrossShare(events), [{ team: 'Alpha', passes: 5, crosses: 1, crossShare: 0.2 }]);
});

test('teamCrossShare: non-pass types and non-string types are ignored', () => {
  const events = [
    { team: 'Alpha', type: 'shot', cross: true },
    { team: 'Alpha', type: 'Pressure', cross: true },
    { team: 'Alpha', type: null, cross: true },
    { team: 'Alpha', type: 42, cross: true },
    { team: 'Alpha', cross: true },
    { team: 'Alpha', type: 'pass', cross: false }
  ];

  assert.deepStrictEqual(teamCrossShare(events), [{ team: 'Alpha', passes: 1, crosses: 0, crossShare: 0 }]);
});

test('teamCrossShare: numeric team ids are normalised and non-finite numbers ignored', () => {
  const events = [
    { team: 7, type: 'pass', cross: true },
    { team: ' 7 ', type: 'pass', cross: false },
    { team: 0, type: 'pass', cross: true },
    { team: Number.NaN, type: 'pass', cross: true },
    { team: Number.POSITIVE_INFINITY, type: 'pass', cross: true },
    { team: Number.NEGATIVE_INFINITY, type: 'pass', cross: true }
  ];

  assert.deepStrictEqual(teamCrossShare(events), [
    { team: '0', passes: 1, crosses: 1, crossShare: 1 },
    { team: '7', passes: 2, crosses: 1, crossShare: 0.5 }
  ]);
});

test('teamCrossShare: null and non-object records are ignored', () => {
  const events = [null, undefined, 'pass', 123, true, { team: 'Alpha', type: 'pass', cross: true }];

  assert.deepStrictEqual(teamCrossShare(events), [{ team: 'Alpha', passes: 1, crosses: 1, crossShare: 1 }]);
});

test('teamCrossShare: team empty after trim or invalid type is ignored', () => {
  const events = [
    { team: '', type: 'pass', cross: true },
    { team: '   \t\n ', type: 'pass', cross: true },
    { team: null, type: 'pass', cross: true },
    { team: undefined, type: 'pass', cross: true },
    { team: { name: 'Alpha' }, type: 'pass', cross: true },
    { team: '  Beta  ', type: 'pass', cross: true }
  ];

  assert.deepStrictEqual(teamCrossShare(events), [{ team: 'Beta', passes: 1, crosses: 1, crossShare: 1 }]);
});

test('teamCrossShare: orders by crossShare descending then team ascending on ties', () => {
  const events = [
    { team: 'Delta', type: 'pass', cross: true },
    { team: 'Delta', type: 'pass', cross: false },
    { team: 'Alpha', type: 'pass', cross: true },
    { team: 'Alpha', type: 'pass', cross: false },
    { team: 'Gamma', type: 'pass', cross: true },
    { team: 'Beta', type: 'pass', cross: true },
    { team: 'Beta', type: 'pass', cross: false }
  ];

  assert.deepStrictEqual(teamCrossShare(events), [
    { team: 'Gamma', passes: 1, crosses: 1, crossShare: 1 },
    { team: 'Alpha', passes: 2, crosses: 1, crossShare: 0.5 },
    { team: 'Beta', passes: 2, crosses: 1, crossShare: 0.5 },
    { team: 'Delta', passes: 2, crosses: 1, crossShare: 0.5 }
  ]);
});

test('teamCrossShare: empty array returns empty array', () => {
  assert.deepStrictEqual(teamCrossShare([]), []);
});

test('teamCrossShare: non-array input returns empty array', () => {
  assert.deepStrictEqual(teamCrossShare(null), []);
  assert.deepStrictEqual(teamCrossShare(undefined), []);
  assert.deepStrictEqual(teamCrossShare('events'), []);
  assert.deepStrictEqual(teamCrossShare(42), []);
  assert.deepStrictEqual(teamCrossShare({ team: 'Alpha', type: 'pass', cross: true }), []);
});

test('teamCrossShare: does not mutate input array or event objects', () => {
  const events = [
    { team: '  Beta  ', type: 'PASS', cross: true },
    { team: 'Alpha', type: 'pass', cross: false }
  ];
  const snapshot = JSON.parse(JSON.stringify(events));

  const result = teamCrossShare(events);

  assert.deepStrictEqual(events, snapshot);
  assert.deepStrictEqual(result, [
    { team: 'Beta', passes: 1, crosses: 1, crossShare: 1 },
    { team: 'Alpha', passes: 1, crosses: 0, crossShare: 0 }
  ]);
});
