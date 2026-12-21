'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { goalkeeperPunches } = require('../src/lib/goalkeeper-punches.js');

test('counts punches per goalkeeper', () => {
  const events = [
    { player: 'Ada', type: 'goalkeeper', technique: 'punch' },
    { player: 'Ben', type: 'goalkeeper', technique: 'punch' },
    { player: 'Ada', type: 'goalkeeper', technique: 'punch' }
  ];

  assert.deepEqual(goalkeeperPunches(events), [
    { player: 'Ada', punches: 2 },
    { player: 'Ben', punches: 1 }
  ]);
});

test('ignores other techniques', () => {
  const events = [
    { player: 'Ada', type: 'goalkeeper', technique: 'catch' },
    { player: 'Ada', type: 'goalkeeper', technique: 'parry' },
    { player: 'Ada', type: 'goalkeeper', technique: 'punch' },
    { player: 'Ben', type: 'goalkeeper' },
    { player: 'Ben', type: 'goalkeeper', technique: null }
  ];

  assert.deepEqual(goalkeeperPunches(events), [{ player: 'Ada', punches: 1 }]);
});

test('ignores other types', () => {
  const events = [
    { player: 'Ada', type: 'shot', technique: 'punch' },
    { player: 'Ada', type: 'pass', technique: 'punch' },
    { player: 'Ben', technique: 'punch' },
    { player: 'Ben', type: null, technique: 'punch' },
    { player: 'Cy', type: 'goalkeeper', technique: 'punch' }
  ];

  assert.deepEqual(goalkeeperPunches(events), [{ player: 'Cy', punches: 1 }]);
});

test('matches type and technique case-insensitively', () => {
  const events = [
    { player: 'Ada', type: 'GOALKEEPER', technique: 'PUNCH' },
    { player: 'Ada', type: 'Goalkeeper', technique: 'Punch' },
    { player: 'Ben', type: 'gOaLkEePeR', technique: 'pUnCh' }
  ];

  assert.deepEqual(goalkeeperPunches(events), [
    { player: 'Ada', punches: 2 },
    { player: 'Ben', punches: 1 }
  ]);
});

test('normalises numeric player to a trimmed string', () => {
  const events = [
    { player: 7, type: 'goalkeeper', technique: 'punch' },
    { player: ' 7 ', type: 'goalkeeper', technique: 'punch' },
    { player: 12, type: 'goalkeeper', technique: 'punch' },
    { player: ' Ada ', type: 'goalkeeper', technique: 'punch' }
  ];

  assert.deepEqual(goalkeeperPunches(events), [
    { player: '7', punches: 2 },
    { player: '12', punches: 1 },
    { player: 'Ada', punches: 1 }
  ]);
});

test('ignores null and non-object records', () => {
  const events = [
    null,
    undefined,
    'goalkeeper',
    42,
    true,
    { player: 'Ada', type: 'goalkeeper', technique: 'punch' }
  ];

  assert.deepEqual(goalkeeperPunches(events), [{ player: 'Ada', punches: 1 }]);
});

test('ignores player that is empty after trim', () => {
  const events = [
    { player: '', type: 'goalkeeper', technique: 'punch' },
    { player: '   ', type: 'goalkeeper', technique: 'punch' },
    { player: null, type: 'goalkeeper', technique: 'punch' },
    { player: undefined, type: 'goalkeeper', technique: 'punch' },
    { player: Number.NaN, type: 'goalkeeper', technique: 'punch' },
    { player: Number.POSITIVE_INFINITY, type: 'goalkeeper', technique: 'punch' },
    { player: {}, type: 'goalkeeper', technique: 'punch' },
    { player: 'Ada', type: 'goalkeeper', technique: 'punch' }
  ];

  assert.deepEqual(goalkeeperPunches(events), [{ player: 'Ada', punches: 1 }]);
});

test('sorts by punches descending then player ascending on ties', () => {
  const events = [
    { player: 'Charlie', type: 'goalkeeper', technique: 'punch' },
    { player: 'Alpha', type: 'goalkeeper', technique: 'punch' },
    { player: 'Bravo', type: 'goalkeeper', technique: 'punch' },
    { player: 'Bravo', type: 'goalkeeper', technique: 'punch' },
    { player: 'Delta', type: 'goalkeeper', technique: 'punch' },
    { player: 'Delta', type: 'goalkeeper', technique: 'punch' }
  ];

  assert.deepEqual(goalkeeperPunches(events), [
    { player: 'Bravo', punches: 2 },
    { player: 'Delta', punches: 2 },
    { player: 'Alpha', punches: 1 },
    { player: 'Charlie', punches: 1 }
  ]);
});

test('returns an empty array for empty input', () => {
  assert.deepEqual(goalkeeperPunches([]), []);
});

test('returns an empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(goalkeeperPunches(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    Object.freeze({ player: 'Ben', type: 'goalkeeper', technique: 'punch' }),
    Object.freeze({ player: 'Ada', type: 'goalkeeper', technique: 'punch' }),
    Object.freeze({ player: 'Ben', type: 'goalkeeper', technique: 'catch' })
  ];
  const snapshot = events.map((event) => ({ ...event }));
  Object.freeze(events);

  const result = goalkeeperPunches(events);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { player: 'Ada', punches: 1 },
    { player: 'Ben', punches: 1 }
  ]);
});
