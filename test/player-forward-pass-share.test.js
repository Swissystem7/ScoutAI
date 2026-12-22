'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { playerForwardPassShare } = require('../src/lib/player-forward-pass-share.js');

test('measures forward pass share per player', () => {
  const events = [
    { player: 'Alice', type: 'pass', startX: 10, endX: 20 },
    { player: 'Alice', type: 'pass', startX: 20, endX: 15 },
    { player: 'Alice', type: 'pass', startX: 20, endX: 30 },
    { player: 'Alice', type: 'pass', startX: 30, endX: 25 },
    { player: 'Bob', type: 'pass', startX: 10, endX: 30 },
    { player: 'Bob', type: 'pass', startX: 30, endX: 40 }
  ];

  assert.deepEqual(playerForwardPassShare(events), [
    { player: 'Bob', passes: 2, forwardPasses: 2, forwardShare: 1 },
    { player: 'Alice', passes: 4, forwardPasses: 2, forwardShare: 0.5 }
  ]);
});

test('equal startX and endX is not forward', () => {
  const events = [
    { player: 'Alice', type: 'pass', startX: 20, endX: 20 },
    { player: 'Alice', type: 'pass', startX: 20, endX: 21 }
  ];

  assert.deepEqual(playerForwardPassShare(events), [
    { player: 'Alice', passes: 2, forwardPasses: 1, forwardShare: 0.5 }
  ]);
});

test('backward pass is not forward', () => {
  const events = [
    { player: 'Alice', type: 'pass', startX: 40, endX: 10 },
    { player: 'Alice', type: 'pass', startX: 30, endX: 29 }
  ];

  assert.deepEqual(playerForwardPassShare(events), [
    { player: 'Alice', passes: 2, forwardPasses: 0, forwardShare: 0 }
  ]);
});

test('non-pass types are ignored and pass type is case-insensitive', () => {
  const events = [
    { player: 'Alice', type: 'Pass', startX: 10, endX: 20 },
    { player: 'Alice', type: 'PASS', startX: 10, endX: 20 },
    { player: 'Alice', type: 'shot', startX: 10, endX: 20 },
    { player: 'Alice', type: 'dribble', startX: 10, endX: 20 },
    { player: 'Alice', type: 42, startX: 10, endX: 20 },
    { player: 'Alice', startX: 10, endX: 20 }
  ];

  assert.deepEqual(playerForwardPassShare(events), [
    { player: 'Alice', passes: 2, forwardPasses: 2, forwardShare: 1 }
  ]);
});

test('non-finite or non-numeric coordinates are ignored', () => {
  const events = [
    { player: 'Alice', type: 'pass', startX: 10, endX: 20 },
    { player: 'Alice', type: 'pass', startX: Number.NaN, endX: 20 },
    { player: 'Alice', type: 'pass', startX: 10, endX: Number.POSITIVE_INFINITY },
    { player: 'Alice', type: 'pass', startX: Number.NEGATIVE_INFINITY, endX: 20 },
    { player: 'Alice', type: 'pass', startX: '10', endX: 20 },
    { player: 'Alice', type: 'pass', startX: 10, endX: '20' },
    { player: 'Alice', type: 'pass', startX: 10 },
    { player: 'Alice', type: 'pass', endX: 20 }
  ];

  assert.deepEqual(playerForwardPassShare(events), [
    { player: 'Alice', passes: 1, forwardPasses: 1, forwardShare: 1 }
  ]);
});

test('numeric player is normalised to a trimmed string', () => {
  const events = [
    { player: 7, type: 'pass', startX: 10, endX: 20 },
    { player: ' 7 ', type: 'pass', startX: 10, endX: 5 },
    { player: ' Alice ', type: 'pass', startX: 10, endX: 20 },
    { player: Number.NaN, type: 'pass', startX: 10, endX: 20 },
    { player: Number.POSITIVE_INFINITY, type: 'pass', startX: 10, endX: 20 }
  ];

  assert.deepEqual(playerForwardPassShare(events), [
    { player: 'Alice', passes: 1, forwardPasses: 1, forwardShare: 1 },
    { player: '7', passes: 2, forwardPasses: 1, forwardShare: 0.5 }
  ]);
});

test('null and non-object records are ignored', () => {
  const events = [
    null,
    undefined,
    'pass',
    42,
    true,
    { player: 'Alice', type: 'pass', startX: 10, endX: 20 }
  ];

  assert.deepEqual(playerForwardPassShare(events), [
    { player: 'Alice', passes: 1, forwardPasses: 1, forwardShare: 1 }
  ]);
});

test('player empty after trim is ignored', () => {
  const events = [
    { player: '', type: 'pass', startX: 10, endX: 20 },
    { player: '   ', type: 'pass', startX: 10, endX: 20 },
    { player: null, type: 'pass', startX: 10, endX: 20 },
    { player: undefined, type: 'pass', startX: 10, endX: 20 },
    { player: true, type: 'pass', startX: 10, endX: 20 },
    { player: {}, type: 'pass', startX: 10, endX: 20 },
    { player: 'Bob', type: 'pass', startX: 10, endX: 20 }
  ];

  assert.deepEqual(playerForwardPassShare(events), [
    { player: 'Bob', passes: 1, forwardPasses: 1, forwardShare: 1 }
  ]);
});

test('orders by forwardShare descending and breaks ties by player ascending', () => {
  const events = [
    { player: 'Zoe', type: 'pass', startX: 10, endX: 20 },
    { player: 'Zoe', type: 'pass', startX: 20, endX: 10 },
    { player: 'Anna', type: 'pass', startX: 10, endX: 20 },
    { player: 'Anna', type: 'pass', startX: 20, endX: 10 },
    { player: 'Maya', type: 'pass', startX: 10, endX: 20 },
    { player: 'Carl', type: 'pass', startX: 20, endX: 10 }
  ];

  assert.deepEqual(playerForwardPassShare(events), [
    { player: 'Maya', passes: 1, forwardPasses: 1, forwardShare: 1 },
    { player: 'Anna', passes: 2, forwardPasses: 1, forwardShare: 0.5 },
    { player: 'Zoe', passes: 2, forwardPasses: 1, forwardShare: 0.5 },
    { player: 'Carl', passes: 1, forwardPasses: 0, forwardShare: 0 }
  ]);
});

test('rounds forwardShare to 3 decimals', () => {
  const events = [
    { player: 'Alice', type: 'pass', startX: 10, endX: 20 },
    { player: 'Alice', type: 'pass', startX: 10, endX: 20 },
    { player: 'Alice', type: 'pass', startX: 20, endX: 10 }
  ];

  assert.deepEqual(playerForwardPassShare(events), [
    { player: 'Alice', passes: 3, forwardPasses: 2, forwardShare: 0.667 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerForwardPassShare([]), []);
});

test('returns empty array for non-array input', () => {
  assert.deepEqual(playerForwardPassShare(null), []);
  assert.deepEqual(playerForwardPassShare(undefined), []);
  assert.deepEqual(playerForwardPassShare({}), []);
  assert.deepEqual(playerForwardPassShare('events'), []);
  assert.deepEqual(playerForwardPassShare(123), []);
  assert.deepEqual(playerForwardPassShare(true), []);
});

test('does not mutate input events', () => {
  const events = [
    { player: 'Alice', type: 'pass', startX: 10, endX: 20 },
    { player: 'Bob', type: 'pass', startX: 30, endX: 20 }
  ];
  const snapshot = structuredClone(events);

  playerForwardPassShare(events);

  assert.deepEqual(events, snapshot);
});
