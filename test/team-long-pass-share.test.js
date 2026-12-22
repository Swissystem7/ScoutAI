'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { teamLongPassShare } = require('../src/lib/team-long-pass-share');

test('long pass share per team', () => {
  const events = [
    { team: 'A', type: 'pass', length: 10 },
    { team: 'A', type: 'pass', length: 35 },
    { team: 'A', type: 'pass', length: 40 },
    { team: 'A', type: 'pass', length: 5 },
    { team: 'B', type: 'pass', length: 10 },
    { team: 'B', type: 'pass', length: 12 }
  ];
  assert.deepStrictEqual(teamLongPassShare(events), [
    { team: 'A', passes: 4, longPasses: 2, longShare: 0.5 },
    { team: 'B', passes: 2, longPasses: 0, longShare: 0 }
  ]);
});

test('boundary length 30 included and 29.9 excluded', () => {
  const events = [
    { team: 'A', type: 'pass', length: 30 },
    { team: 'A', type: 'pass', length: 29.9 }
  ];
  assert.deepStrictEqual(teamLongPassShare(events), [
    { team: 'A', passes: 2, longPasses: 1, longShare: 0.5 }
  ]);
});

test('negative length ignored', () => {
  const events = [
    { team: 'A', type: 'pass', length: -1 },
    { team: 'A', type: 'pass', length: 10 }
  ];
  assert.deepStrictEqual(teamLongPassShare(events), [
    { team: 'A', passes: 1, longPasses: 0, longShare: 0 }
  ]);
});

test('non-pass types ignored and type is case-insensitive', () => {
  const events = [
    { team: 'A', type: 'shot', length: 50 },
    { team: 'A', type: 'PASS', length: 50 },
    { team: 'A', type: 'Pass', length: 10 }
  ];
  assert.deepStrictEqual(teamLongPassShare(events), [
    { team: 'A', passes: 2, longPasses: 1, longShare: 0.5 }
  ]);
});

test('non-finite length ignored', () => {
  const events = [
    { team: 'A', type: 'pass', length: NaN },
    { team: 'A', type: 'pass', length: Infinity },
    { team: 'A', type: 'pass', length: '40' },
    { team: 'A', type: 'pass', length: 40 }
  ];
  assert.deepStrictEqual(teamLongPassShare(events), [
    { team: 'A', passes: 1, longPasses: 1, longShare: 1 }
  ]);
});

test('numeric team normalised', () => {
  const events = [
    { team: 7, type: 'pass', length: 40 },
    { team: ' 7 ', type: 'pass', length: 10 }
  ];
  assert.deepStrictEqual(teamLongPassShare(events), [
    { team: '7', passes: 2, longPasses: 1, longShare: 0.5 }
  ]);
});

test('null and non-object records ignored', () => {
  const events = [null, undefined, 42, 'pass', { team: 'A', type: 'pass', length: 40 }];
  assert.deepStrictEqual(teamLongPassShare(events), [
    { team: 'A', passes: 1, longPasses: 1, longShare: 1 }
  ]);
});

test('team empty after trim ignored', () => {
  const events = [
    { team: '   ', type: 'pass', length: 40 },
    { team: '', type: 'pass', length: 40 },
    { team: 'A', type: 'pass', length: 40 }
  ];
  assert.deepStrictEqual(teamLongPassShare(events), [
    { team: 'A', passes: 1, longPasses: 1, longShare: 1 }
  ]);
});

test('ordering by longShare descending then team ascending on ties', () => {
  const events = [
    { team: 'B', type: 'pass', length: 40 },
    { team: 'B', type: 'pass', length: 10 },
    { team: 'A', type: 'pass', length: 40 },
    { team: 'A', type: 'pass', length: 10 },
    { team: 'C', type: 'pass', length: 40 }
  ];
  assert.deepStrictEqual(teamLongPassShare(events), [
    { team: 'C', passes: 1, longPasses: 1, longShare: 1 },
    { team: 'A', passes: 2, longPasses: 1, longShare: 0.5 },
    { team: 'B', passes: 2, longPasses: 1, longShare: 0.5 }
  ]);
});

test('empty and non-array input return empty array', () => {
  assert.deepStrictEqual(teamLongPassShare([]), []);
  assert.deepStrictEqual(teamLongPassShare(null), []);
  assert.deepStrictEqual(teamLongPassShare(undefined), []);
  assert.deepStrictEqual(teamLongPassShare('nope'), []);
  assert.deepStrictEqual(teamLongPassShare({}), []);
});

test('rounding to 3 decimals', () => {
  const events = [
    { team: 'A', type: 'pass', length: 40 },
    { team: 'A', type: 'pass', length: 10 },
    { team: 'A', type: 'pass', length: 10 }
  ];
  assert.deepStrictEqual(teamLongPassShare(events), [
    { team: 'A', passes: 3, longPasses: 1, longShare: 0.333 }
  ]);
});

test('inputs not mutated', () => {
  const events = [
    { team: 'A', type: 'pass', length: 40 },
    { team: 'A', type: 'pass', length: 10 }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  teamLongPassShare(events);
  assert.deepStrictEqual(events, copy);
});
