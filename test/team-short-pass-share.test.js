const assert = require('node:assert/strict');
const test = require('node:test');
const { teamShortPassShare } = require('../src/lib/team-short-pass-share.js');

test('teamShortPassShare: short pass share per team', () => {
  const events = [
    { team: 'Alpha', type: 'pass', length: 10 },
    { team: 'Alpha', type: 'pass', length: 20 },
    { team: 'Alpha', type: 'pass', length: 5 },
    { team: 'Beta', type: 'pass', length: 30 },
    { team: 'Beta', type: 'pass', length: 40 }
  ];
  assert.deepStrictEqual(teamShortPassShare(events), [
    { team: 'Alpha', passes: 3, shortPasses: 2, shortShare: 0.667 },
    { team: 'Beta', passes: 2, shortPasses: 0, shortShare: 0 }
  ]);
});

test('teamShortPassShare: boundary length 15 included and 15.1 excluded', () => {
  const events = [
    { team: 'Alpha', type: 'pass', length: 15 },
    { team: 'Alpha', type: 'pass', length: 15.1 }
  ];
  assert.deepStrictEqual(teamShortPassShare(events), [
    { team: 'Alpha', passes: 2, shortPasses: 1, shortShare: 0.5 }
  ]);
});

test('teamShortPassShare: negative length ignored', () => {
  const events = [
    { team: 'Alpha', type: 'pass', length: -1 },
    { team: 'Alpha', type: 'pass', length: 10 }
  ];
  assert.deepStrictEqual(teamShortPassShare(events), [
    { team: 'Alpha', passes: 1, shortPasses: 1, shortShare: 1 }
  ]);
});

test('teamShortPassShare: non-pass types ignored and pass is case-insensitive', () => {
  const events = [
    { team: 'Alpha', type: 'shot', length: 5 },
    { team: 'Alpha', type: 'PASS', length: 5 },
    { team: 'Alpha', type: 'Pass', length: 20 }
  ];
  assert.deepStrictEqual(teamShortPassShare(events), [
    { team: 'Alpha', passes: 2, shortPasses: 1, shortShare: 0.5 }
  ]);
});

test('teamShortPassShare: non-finite length ignored', () => {
  const events = [
    { team: 'Alpha', type: 'pass', length: Number.NaN },
    { team: 'Alpha', type: 'pass', length: Number.POSITIVE_INFINITY },
    { team: 'Alpha', type: 'pass', length: '10' },
    { team: 'Alpha', type: 'pass', length: 10 }
  ];
  assert.deepStrictEqual(teamShortPassShare(events), [
    { team: 'Alpha', passes: 1, shortPasses: 1, shortShare: 1 }
  ]);
});

test('teamShortPassShare: numeric team normalised', () => {
  const events = [
    { team: 7, type: 'pass', length: 10 },
    { team: '7', type: 'pass', length: 20 },
    { team: 8, type: 'pass', length: 10 }
  ];
  assert.deepStrictEqual(teamShortPassShare(events), [
    { team: '8', passes: 1, shortPasses: 1, shortShare: 1 },
    { team: '7', passes: 2, shortPasses: 1, shortShare: 0.5 }
  ]);
});

test('teamShortPassShare: null and non-object records ignored', () => {
  const events = [null, undefined, 42, 'pass', { team: 'Alpha', type: 'pass', length: 10 }];
  assert.deepStrictEqual(teamShortPassShare(events), [
    { team: 'Alpha', passes: 1, shortPasses: 1, shortShare: 1 }
  ]);
});

test('teamShortPassShare: team empty after trim ignored', () => {
  const events = [
    { team: '', type: 'pass', length: 10 },
    { team: '   ', type: 'pass', length: 10 },
    { team: ' Alpha ', type: 'pass', length: 10 }
  ];
  assert.deepStrictEqual(teamShortPassShare(events), [
    { team: 'Alpha', passes: 1, shortPasses: 1, shortShare: 1 }
  ]);
});

test('teamShortPassShare: ordering by shortShare descending and ties by team ascending', () => {
  const events = [
    { team: 'Beta', type: 'pass', length: 10 },
    { team: 'Beta', type: 'pass', length: 20 },
    { team: 'Alpha', type: 'pass', length: 10 },
    { team: 'Alpha', type: 'pass', length: 20 },
    { team: 'Gamma', type: 'pass', length: 5 }
  ];
  assert.deepStrictEqual(teamShortPassShare(events), [
    { team: 'Gamma', passes: 1, shortPasses: 1, shortShare: 1 },
    { team: 'Alpha', passes: 2, shortPasses: 1, shortShare: 0.5 },
    { team: 'Beta', passes: 2, shortPasses: 1, shortShare: 0.5 }
  ]);
});

test('teamShortPassShare: empty input returns empty array', () => {
  assert.deepStrictEqual(teamShortPassShare([]), []);
});

test('teamShortPassShare: non-array input returns empty array', () => {
  assert.deepStrictEqual(teamShortPassShare(null), []);
  assert.deepStrictEqual(teamShortPassShare(undefined), []);
  assert.deepStrictEqual(teamShortPassShare('events'), []);
  assert.deepStrictEqual(teamShortPassShare({}), []);
});

test('teamShortPassShare: inputs not mutated', () => {
  const events = [
    { team: 'Alpha', type: 'pass', length: 10 },
    { team: 'Alpha', type: 'pass', length: 20 }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  const result = teamShortPassShare(events);
  assert.deepStrictEqual(events, copy);
  assert.deepStrictEqual(result, [{ team: 'Alpha', passes: 2, shortPasses: 1, shortShare: 0.5 }]);
});
