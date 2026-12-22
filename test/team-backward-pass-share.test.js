'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { teamBackwardPassShare } = require('../src/lib/team-backward-pass-share.js');

test('computes backward pass share per team rounded to 3 decimals', () => {
  const events = [
    { team: 'Arsenal', type: 'pass', startX: 60, endX: 50 },
    { team: 'Arsenal', type: 'PASS', startX: 40, endX: 55 },
    { team: 'Arsenal', type: 'Pass', startX: 70, endX: 65 },
    { team: 'Barcelona', type: 'pass', startX: 50, endX: 45 },
    { team: 'Barcelona', type: 'pass', startX: 50, endX: 60 },
    { team: 'Barcelona', type: 'pass', startX: 55, endX: 75 }
  ];

  assert.deepEqual(teamBackwardPassShare(events), [
    { team: 'Arsenal', passes: 3, backwardPasses: 2, backwardShare: 0.667 },
    { team: 'Barcelona', passes: 3, backwardPasses: 1, backwardShare: 0.333 }
  ]);
});

test('treats equal startX and endX as not backward', () => {
  const events = [
    { team: 'Arsenal', type: 'pass', startX: 50, endX: 50 },
    { team: 'Arsenal', type: 'pass', startX: 50, endX: 40 }
  ];

  assert.deepEqual(teamBackwardPassShare(events), [
    { team: 'Arsenal', passes: 2, backwardPasses: 1, backwardShare: 0.5 }
  ]);
});

test('treats forward passes as not backward', () => {
  const events = [
    { team: 'Chelsea', type: 'pass', startX: 30, endX: 60 },
    { team: 'Chelsea', type: 'pass', startX: 60, endX: 85 }
  ];

  assert.deepEqual(teamBackwardPassShare(events), [
    { team: 'Chelsea', passes: 2, backwardPasses: 0, backwardShare: 0 }
  ]);
});

test('ignores non-pass event types', () => {
  const events = [
    { team: 'Arsenal', type: 'pass', startX: 60, endX: 40 },
    { team: 'Arsenal', type: 'shot', startX: 90, endX: 80 },
    { team: 'Arsenal', type: 'carry', startX: 50, endX: 30 },
    { team: 'Arsenal', type: null, startX: 50, endX: 30 },
    { team: 'Arsenal', type: 123, startX: 50, endX: 30 },
    { team: 'Arsenal', startX: 50, endX: 30 }
  ];

  assert.deepEqual(teamBackwardPassShare(events), [
    { team: 'Arsenal', passes: 1, backwardPasses: 1, backwardShare: 1 }
  ]);
});

test('ignores events with non-finite startX or endX', () => {
  const events = [
    { team: 'Arsenal', type: 'pass', startX: 60, endX: 40 },
    { team: 'Arsenal', type: 'pass', startX: Number.NaN, endX: 40 },
    { team: 'Arsenal', type: 'pass', startX: 60, endX: Number.POSITIVE_INFINITY },
    { team: 'Arsenal', type: 'pass', startX: Number.NEGATIVE_INFINITY, endX: 40 },
    { team: 'Arsenal', type: 'pass', startX: '60', endX: 40 },
    { team: 'Arsenal', type: 'pass', startX: 60, endX: null },
    { team: 'Arsenal', type: 'pass', startX: undefined, endX: 40 }
  ];

  assert.deepEqual(teamBackwardPassShare(events), [
    { team: 'Arsenal', passes: 1, backwardPasses: 1, backwardShare: 1 }
  ]);
});

test('normalises numeric team ids and merges trimmed string equivalents', () => {
  const events = [
    { team: 42, type: 'pass', startX: 50, endX: 40 },
    { team: ' 42 ', type: 'pass', startX: 40, endX: 60 },
    { team: 0, type: 'pass', startX: 30, endX: 20 }
  ];

  assert.deepEqual(teamBackwardPassShare(events), [
    { team: '0', passes: 1, backwardPasses: 1, backwardShare: 1 },
    { team: '42', passes: 2, backwardPasses: 1, backwardShare: 0.5 }
  ]);
});

test('ignores null and non-object records', () => {
  const events = [
    null,
    undefined,
    'pass',
    42,
    true,
    { team: 'Liverpool', type: 'pass', startX: 70, endX: 50 }
  ];

  assert.deepEqual(teamBackwardPassShare(events), [
    { team: 'Liverpool', passes: 1, backwardPasses: 1, backwardShare: 1 }
  ]);
});

test('ignores events whose team is empty after trim or invalid', () => {
  const events = [
    { team: '', type: 'pass', startX: 60, endX: 40 },
    { team: '   ', type: 'pass', startX: 60, endX: 40 },
    { team: Number.NaN, type: 'pass', startX: 60, endX: 40 },
    { team: Number.POSITIVE_INFINITY, type: 'pass', startX: 60, endX: 40 },
    { team: null, type: 'pass', startX: 60, endX: 40 },
    { team: undefined, type: 'pass', startX: 60, endX: 40 },
    { team: {}, type: 'pass', startX: 60, endX: 40 },
    { team: true, type: 'pass', startX: 60, endX: 40 },
    { team: '  Milan  ', type: 'pass', startX: 60, endX: 40 }
  ];

  assert.deepEqual(teamBackwardPassShare(events), [
    { team: 'Milan', passes: 1, backwardPasses: 1, backwardShare: 1 }
  ]);
});

test('orders by backwardShare descending and breaks ties by team ascending', () => {
  const events = [
    { team: 'Valencia', type: 'pass', startX: 60, endX: 50 },
    { team: 'Valencia', type: 'pass', startX: 50, endX: 70 },
    { team: 'Arsenal', type: 'pass', startX: 60, endX: 50 },
    { team: 'Arsenal', type: 'pass', startX: 50, endX: 70 },
    { team: 'Milan', type: 'pass', startX: 60, endX: 50 },
    { team: 'Beta', type: 'pass', startX: 40, endX: 60 }
  ];

  assert.deepEqual(teamBackwardPassShare(events), [
    { team: 'Milan', passes: 1, backwardPasses: 1, backwardShare: 1 },
    { team: 'Arsenal', passes: 2, backwardPasses: 1, backwardShare: 0.5 },
    { team: 'Valencia', passes: 2, backwardPasses: 1, backwardShare: 0.5 },
    { team: 'Beta', passes: 1, backwardPasses: 0, backwardShare: 0 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(teamBackwardPassShare([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(teamBackwardPassShare(null), []);
  assert.deepEqual(teamBackwardPassShare(undefined), []);
  assert.deepEqual(teamBackwardPassShare({}), []);
  assert.deepEqual(teamBackwardPassShare('events'), []);
  assert.deepEqual(teamBackwardPassShare(123), []);
  assert.deepEqual(teamBackwardPassShare(true), []);
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ team: 'Barcelona', type: 'pass', startX: 60, endX: 40 }),
    Object.freeze({ team: 'Arsenal', type: 'pass', startX: 50, endX: 70 })
  ];
  Object.freeze(events);

  const snapshot = structuredClone(events);
  const result = teamBackwardPassShare(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Barcelona', passes: 1, backwardPasses: 1, backwardShare: 1 },
    { team: 'Arsenal', passes: 1, backwardPasses: 0, backwardShare: 0 }
  ]);
});
