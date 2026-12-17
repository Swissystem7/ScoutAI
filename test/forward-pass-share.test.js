const assert = require('node:assert/strict');
const test = require('node:test');
const { forwardPassShare } = require('../src/lib/forward-pass-share.js');

test('forwardPassShare computes forward pass share correctly', () => {
  const events = [
    { playerId: 10, type: 'Pass', start: [10, 20], end: [30, 25] }, // forward
    { playerId: 10, type: 'Pass', start: [40, 20], end: [35, 25] }, // not forward
    { playerId: 10, type: 'Pass', start: [30, 25], end: [50, 30] }, // forward
    { playerId: 20, type: 'Pass', start: [50, 50], end: [40, 50] }  // backward
  ];

  const result = forwardPassShare(events);
  assert.deepEqual(result, [
    { playerId: 10, passes: 3, forward: 2, forwardShare: 0.667 },
    { playerId: 20, passes: 1, forward: 0, forwardShare: 0 }
  ]);
});

test('sideways pass (end[0] === start[0]) is not considered forward', () => {
  const events = [
    { playerId: 1, type: 'Pass', start: [50, 20], end: [50, 40] }
  ];
  const result = forwardPassShare(events);
  assert.deepEqual(result, [
    { playerId: 1, passes: 1, forward: 0, forwardShare: 0 }
  ]);
});

test('backward pass (end[0] < start[0]) is not considered forward', () => {
  const events = [
    { playerId: 2, type: 'Pass', start: [60, 20], end: [40, 40] }
  ];
  const result = forwardPassShare(events);
  assert.deepEqual(result, [
    { playerId: 2, passes: 1, forward: 0, forwardShare: 0 }
  ]);
});

test('rounding forward share to 3 decimals', () => {
  const events = [
    { playerId: 5, type: 'Pass', start: [0, 0], end: [10, 0] },
    { playerId: 5, type: 'Pass', start: [0, 0], end: [10, 0] },
    { playerId: 5, type: 'Pass', start: [10, 0], end: [5, 0] }
  ]; // 2 forward out of 3 = 0.6666... -> 0.667
  const result = forwardPassShare(events);
  assert.equal(result[0].forwardShare, 0.667);
});

test('invalid coordinates or non-Pass types are ignored', () => {
  const events = [
    { playerId: 1, type: 'Pass', start: [10, 10], end: [20, 20] }, // valid forward
    { playerId: 1, type: 'Pass', start: 'invalid', end: [20, 20] }, // invalid start
    { playerId: 1, type: 'Pass', start: [10, 10], end: [null, 20] }, // invalid end
    { playerId: 1, type: 'Shot', start: [10, 10], end: [20, 20] }, // not a pass
    { type: 'Pass', start: [10, 10], end: [20, 20] } // missing playerId
  ];
  const result = forwardPassShare(events);
  assert.deepEqual(result, [
    { playerId: 1, passes: 1, forward: 1, forwardShare: 1 }
  ]);
});

test('results are sorted by playerId ascending', () => {
  const events = [
    { playerId: 'playerC', type: 'Pass', start: [10, 0], end: [20, 0] },
    { playerId: 'playerA', type: 'Pass', start: [10, 0], end: [20, 0] },
    { playerId: 'playerB', type: 'Pass', start: [10, 0], end: [20, 0] }
  ];
  const result = forwardPassShare(events);
  assert.deepEqual(
    result.map((r) => r.playerId),
    ['playerA', 'playerB', 'playerC']
  );
});

test('non-array input returns empty array', () => {
  for (const input of [undefined, null, {}, 'string', 123]) {
    assert.deepEqual(forwardPassShare(input), []);
  }
});

test('inputs are not mutated', () => {
  const events = [
    { playerId: 1, type: 'Pass', start: [10, 10], end: [20, 20] }
  ];
  const clone = JSON.parse(JSON.stringify(events));
  forwardPassShare(events);
  assert.deepEqual(events, clone);
});
