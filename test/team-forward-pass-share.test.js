'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const { teamForwardPassShare } = require('../src/lib/team-forward-pass-share');

test('forward pass share per team', () => {
  const events = [
    { team: 'A', type: 'pass', startX: 10, endX: 20 },
    { team: 'A', type: 'pass', startX: 20, endX: 10 },
    { team: 'A', type: 'pass', startX: 10, endX: 30 },
    { team: 'A', type: 'pass', startX: 30, endX: 30 },
    { team: 'B', type: 'pass', startX: 0, endX: 5 }
  ];
  assert.deepEqual(teamForwardPassShare(events), [
    { team: 'B', passes: 1, forwardPasses: 1, forwardShare: 1 },
    { team: 'A', passes: 4, forwardPasses: 2, forwardShare: 0.5 }
  ]);
});

test('equal startX and endX is not forward', () => {
  const events = [{ team: 'A', type: 'pass', startX: 15, endX: 15 }];
  assert.deepEqual(teamForwardPassShare(events), [
    { team: 'A', passes: 1, forwardPasses: 0, forwardShare: 0 }
  ]);
});

test('backward pass is not forward', () => {
  const events = [{ team: 'A', type: 'pass', startX: 40, endX: 10 }];
  assert.deepEqual(teamForwardPassShare(events), [
    { team: 'A', passes: 1, forwardPasses: 0, forwardShare: 0 }
  ]);
});

test('non-pass types are ignored and pass type is case-insensitive', () => {
  const events = [
    { team: 'A', type: 'shot', startX: 10, endX: 20 },
    { team: 'A', type: 'dribble', startX: 10, endX: 20 },
    { team: 'A', type: 'PASS', startX: 10, endX: 20 },
    { team: 'A', type: 'Pass', startX: 20, endX: 10 }
  ];
  assert.deepEqual(teamForwardPassShare(events), [
    { team: 'A', passes: 2, forwardPasses: 1, forwardShare: 0.5 }
  ]);
});

test('non-finite coordinates are ignored', () => {
  const events = [
    { team: 'A', type: 'pass', startX: Number.NaN, endX: 20 },
    { team: 'A', type: 'pass', startX: 10, endX: Number.POSITIVE_INFINITY },
    { team: 'A', type: 'pass', startX: '10', endX: 20 },
    { team: 'A', type: 'pass', startX: 10 },
    { team: 'A', type: 'pass', startX: 10, endX: 20 }
  ];
  assert.deepEqual(teamForwardPassShare(events), [
    { team: 'A', passes: 1, forwardPasses: 1, forwardShare: 1 }
  ]);
});

test('numeric team is normalised to string', () => {
  const events = [
    { team: 7, type: 'pass', startX: 10, endX: 20 },
    { team: '7', type: 'pass', startX: 20, endX: 10 },
    { team: 7, type: 'pass', startX: 10, endX: 15 }
  ];
  assert.deepEqual(teamForwardPassShare(events), [
    { team: '7', passes: 3, forwardPasses: 2, forwardShare: 0.667 }
  ]);
});

test('null and non-object records are ignored', () => {
  const events = [
    null,
    undefined,
    'pass',
    42,
    true,
    { team: 'A', type: 'pass', startX: 10, endX: 20 }
  ];
  assert.deepEqual(teamForwardPassShare(events), [
    { team: 'A', passes: 1, forwardPasses: 1, forwardShare: 1 }
  ]);
});

test('team empty after trim is ignored', () => {
  const events = [
    { team: '', type: 'pass', startX: 10, endX: 20 },
    { team: '   ', type: 'pass', startX: 10, endX: 20 },
    { team: '  A  ', type: 'pass', startX: 10, endX: 20 }
  ];
  assert.deepEqual(teamForwardPassShare(events), [
    { team: 'A', passes: 1, forwardPasses: 1, forwardShare: 1 }
  ]);
});

test('ordering by forwardShare descending then team ascending on ties', () => {
  const events = [
    { team: 'Zeta', type: 'pass', startX: 10, endX: 20 },
    { team: 'Zeta', type: 'pass', startX: 20, endX: 10 },
    { team: 'Alpha', type: 'pass', startX: 10, endX: 20 },
    { team: 'Alpha', type: 'pass', startX: 20, endX: 10 },
    { team: 'Mid', type: 'pass', startX: 10, endX: 20 }
  ];
  assert.deepEqual(teamForwardPassShare(events), [
    { team: 'Mid', passes: 1, forwardPasses: 1, forwardShare: 1 },
    { team: 'Alpha', passes: 2, forwardPasses: 1, forwardShare: 0.5 },
    { team: 'Zeta', passes: 2, forwardPasses: 1, forwardShare: 0.5 }
  ]);
});

test('empty input returns empty array', () => {
  assert.deepEqual(teamForwardPassShare([]), []);
});

test('non-array input returns empty array', () => {
  assert.deepEqual(teamForwardPassShare(null), []);
  assert.deepEqual(teamForwardPassShare(undefined), []);
  assert.deepEqual(teamForwardPassShare('events'), []);
  assert.deepEqual(teamForwardPassShare({}), []);
  assert.deepEqual(teamForwardPassShare(42), []);
});

test('forwardShare is rounded to 3 decimals', () => {
  const events = [
    { team: 'A', type: 'pass', startX: 0, endX: 1 },
    { team: 'A', type: 'pass', startX: 1, endX: 0 },
    { team: 'A', type: 'pass', startX: 1, endX: 0 }
  ];
  assert.deepEqual(teamForwardPassShare(events), [
    { team: 'A', passes: 3, forwardPasses: 1, forwardShare: 0.333 }
  ]);
});

test('inputs are not mutated', () => {
  const events = [
    { team: 'A', type: 'pass', startX: 10, endX: 20 },
    { team: 'B', type: 'pass', startX: 20, endX: 10 }
  ];
  const snapshot = events.map((event) => ({ ...event }));
  teamForwardPassShare(events);
  assert.deepEqual(events, snapshot);
});
