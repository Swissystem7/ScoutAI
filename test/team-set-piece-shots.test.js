'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { teamSetPieceShots } = require('../src/lib/team-set-piece-shots.js');

test('counts set-piece shots per team', () => {
  const events = [
    { team: 'Arsenal', type: 'shot', playPattern: 'corner' },
    { team: 'Chelsea', type: 'shot', playPattern: 'free-kick' },
    { team: 'Arsenal', type: 'shot', playPattern: 'throw-in' },
    { team: 'Arsenal', type: 'shot', playPattern: 'corner' },
    { team: 'Chelsea', type: 'shot', playPattern: 'corner' }
  ];
  assert.deepEqual(teamSetPieceShots(events), [
    { team: 'Arsenal', setPieceShots: 3 },
    { team: 'Chelsea', setPieceShots: 2 }
  ]);
});

test('ignores open-play shots', () => {
  const events = [
    { team: 'Arsenal', type: 'shot', playPattern: 'open-play' },
    { team: 'Arsenal', type: 'shot', playPattern: 'regular-play' },
    { team: 'Arsenal', type: 'shot', playPattern: 'penalty' },
    { team: 'Arsenal', type: 'shot' },
    { team: 'Arsenal', type: 'shot', playPattern: 'corner' }
  ];
  assert.deepEqual(teamSetPieceShots(events), [{ team: 'Arsenal', setPieceShots: 1 }]);
});

test('ignores non-shot types', () => {
  const events = [
    { team: 'Arsenal', type: 'pass', playPattern: 'corner' },
    { team: 'Arsenal', type: 'pressure', playPattern: 'free-kick' },
    { team: 'Arsenal', playPattern: 'throw-in' },
    { team: 'Arsenal', type: 'shot', playPattern: 'throw-in' }
  ];
  assert.deepEqual(teamSetPieceShots(events), [{ team: 'Arsenal', setPieceShots: 1 }]);
});

test('matches type and playPattern case-insensitively', () => {
  const events = [
    { team: 'Arsenal', type: 'SHOT', playPattern: 'Corner' },
    { team: 'Arsenal', type: 'Shot', playPattern: 'FREE-KICK' },
    { team: 'Arsenal', type: 'sHoT', playPattern: 'Throw-In' },
    { team: 'Chelsea', type: 'SHOT', playPattern: 'CORNER' }
  ];
  assert.deepEqual(teamSetPieceShots(events), [
    { team: 'Arsenal', setPieceShots: 3 },
    { team: 'Chelsea', setPieceShots: 1 }
  ]);
});

test('normalises numeric team to string', () => {
  const events = [
    { team: 42, type: 'shot', playPattern: 'corner' },
    { team: '42', type: 'shot', playPattern: 'free-kick' },
    { team: 7, type: 'shot', playPattern: 'throw-in' },
    { team: Number.NaN, type: 'shot', playPattern: 'corner' },
    { team: Number.POSITIVE_INFINITY, type: 'shot', playPattern: 'corner' }
  ];
  assert.deepEqual(teamSetPieceShots(events), [
    { team: '42', setPieceShots: 2 },
    { team: '7', setPieceShots: 1 }
  ]);
});

test('ignores null and non-object records', () => {
  const events = [
    null,
    undefined,
    'shot',
    123,
    true,
    { team: 'Napoli', type: 'shot', playPattern: 'corner' }
  ];
  assert.deepEqual(teamSetPieceShots(events), [{ team: 'Napoli', setPieceShots: 1 }]);
});

test('ignores team empty after trim', () => {
  const events = [
    { team: '', type: 'shot', playPattern: 'corner' },
    { team: '   ', type: 'shot', playPattern: 'free-kick' },
    { team: null, type: 'shot', playPattern: 'corner' },
    { type: 'shot', playPattern: 'corner' },
    { team: '  Liverpool  ', type: 'shot', playPattern: 'corner' }
  ];
  assert.deepEqual(teamSetPieceShots(events), [{ team: 'Liverpool', setPieceShots: 1 }]);
});

test('orders by setPieceShots descending then team ascending on ties', () => {
  const events = [
    { team: 'Zeta', type: 'shot', playPattern: 'corner' },
    { team: 'Beta', type: 'shot', playPattern: 'corner' },
    { team: 'Alpha', type: 'shot', playPattern: 'corner' },
    { team: 'Top FC', type: 'shot', playPattern: 'free-kick' },
    { team: 'Top FC', type: 'shot', playPattern: 'corner' },
    { team: 'Top FC', type: 'shot', playPattern: 'throw-in' },
    { team: 'Zeta', type: 'shot', playPattern: 'throw-in' },
    { team: 'Alpha', type: 'shot', playPattern: 'throw-in' },
    { team: 'Beta', type: 'shot', playPattern: 'free-kick' }
  ];
  assert.deepEqual(teamSetPieceShots(events), [
    { team: 'Top FC', setPieceShots: 3 },
    { team: 'Alpha', setPieceShots: 2 },
    { team: 'Beta', setPieceShots: 2 },
    { team: 'Zeta', setPieceShots: 2 }
  ]);
});

test('orders teams with different counts descending', () => {
  const events = [
    { team: 'Low FC', type: 'shot', playPattern: 'corner' },
    { team: 'Mid FC', type: 'shot', playPattern: 'corner' },
    { team: 'Mid FC', type: 'shot', playPattern: 'free-kick' },
    { team: 'Top FC', type: 'shot', playPattern: 'corner' },
    { team: 'Top FC', type: 'shot', playPattern: 'free-kick' },
    { team: 'Top FC', type: 'shot', playPattern: 'throw-in' }
  ];
  assert.deepEqual(teamSetPieceShots(events), [
    { team: 'Top FC', setPieceShots: 3 },
    { team: 'Mid FC', setPieceShots: 2 },
    { team: 'Low FC', setPieceShots: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(teamSetPieceShots([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [null, undefined, {}, 'shot', 123, true, Number.NaN]) {
    assert.deepEqual(teamSetPieceShots(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { team: 'Zeta', type: 'shot', playPattern: 'corner' },
    { team: 'Alpha', type: 'shot', playPattern: 'free-kick' },
    { team: 'Alpha', type: 'pass', playPattern: 'corner' }
  ];
  const snapshot = structuredClone(events);
  const result = teamSetPieceShots(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'Alpha', setPieceShots: 1 },
    { team: 'Zeta', setPieceShots: 1 }
  ]);
});
