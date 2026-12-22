'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { playerSetPieceShots } = require('../src/lib/player-set-piece-shots.js');

test('playerSetPieceShots: set-piece shots counted per player', () => {
  const events = [
    { player: 'Alice', type: 'shot', playPattern: 'from corner' },
    { player: 'Alice', type: 'shot', playPattern: 'from free kick' },
    { player: 'Bob', type: 'shot', playPattern: 'from corner' }
  ];
  assert.deepStrictEqual(playerSetPieceShots(events), [
    { player: 'Alice', setPieceShots: 2 },
    { player: 'Bob', setPieceShots: 1 }
  ]);
});

test('playerSetPieceShots: each set-piece play pattern counted', () => {
  const events = [
    { player: 'Alice', type: 'shot', playPattern: 'from corner' },
    { player: 'Alice', type: 'shot', playPattern: 'from free kick' },
    { player: 'Alice', type: 'shot', playPattern: 'from throw in' },
    { player: 'Alice', type: 'shot', playPattern: 'from goal kick' }
  ];
  assert.deepStrictEqual(playerSetPieceShots(events), [{ player: 'Alice', setPieceShots: 4 }]);
});

test('playerSetPieceShots: open-play shots ignored', () => {
  const events = [
    { player: 'Alice', type: 'shot', playPattern: 'regular play' },
    { player: 'Alice', type: 'shot', playPattern: 'from counter' },
    { player: 'Alice', type: 'shot', playPattern: 'from corner' }
  ];
  assert.deepStrictEqual(playerSetPieceShots(events), [{ player: 'Alice', setPieceShots: 1 }]);
});

test('playerSetPieceShots: non-shot types ignored', () => {
  const events = [
    { player: 'Alice', type: 'pass', playPattern: 'from corner' },
    { player: 'Alice', type: 'carry', playPattern: 'from free kick' },
    { player: 'Alice', type: 'shot', playPattern: 'from corner' }
  ];
  assert.deepStrictEqual(playerSetPieceShots(events), [{ player: 'Alice', setPieceShots: 1 }]);
});

test('playerSetPieceShots: case-insensitive type and playPattern', () => {
  const events = [
    { player: 'Alice', type: 'SHOT', playPattern: 'From Corner' },
    { player: 'Alice', type: 'Shot', playPattern: 'FROM FREE KICK' },
    { player: 'Bob', type: 'sHoT', playPattern: 'From Throw In' }
  ];
  assert.deepStrictEqual(playerSetPieceShots(events), [
    { player: 'Alice', setPieceShots: 2 },
    { player: 'Bob', setPieceShots: 1 }
  ]);
});

test('playerSetPieceShots: numeric player normalised', () => {
  const events = [
    { player: 7, type: 'shot', playPattern: 'from corner' },
    { player: '7', type: 'shot', playPattern: 'from free kick' },
    { player: 10, type: 'shot', playPattern: 'from corner' }
  ];
  assert.deepStrictEqual(playerSetPieceShots(events), [
    { player: '7', setPieceShots: 2 },
    { player: '10', setPieceShots: 1 }
  ]);
});

test('playerSetPieceShots: null and non-object records ignored', () => {
  const events = [
    null,
    undefined,
    'shot',
    42,
    true,
    { player: 'Alice', type: 'shot', playPattern: 'from corner' }
  ];
  assert.deepStrictEqual(playerSetPieceShots(events), [{ player: 'Alice', setPieceShots: 1 }]);
});

test('playerSetPieceShots: player empty after trim ignored', () => {
  const events = [
    { player: '', type: 'shot', playPattern: 'from corner' },
    { player: '   ', type: 'shot', playPattern: 'from corner' },
    { player: ' Alice ', type: 'shot', playPattern: 'from corner' }
  ];
  assert.deepStrictEqual(playerSetPieceShots(events), [{ player: 'Alice', setPieceShots: 1 }]);
});

test('playerSetPieceShots: ordering and ties', () => {
  const events = [
    { player: 'Carol', type: 'shot', playPattern: 'from corner' },
    { player: 'Bob', type: 'shot', playPattern: 'from corner' },
    { player: 'Alice', type: 'shot', playPattern: 'from corner' },
    { player: 'Bob', type: 'shot', playPattern: 'from free kick' },
    { player: 'Alice', type: 'shot', playPattern: 'from free kick' }
  ];
  assert.deepStrictEqual(playerSetPieceShots(events), [
    { player: 'Alice', setPieceShots: 2 },
    { player: 'Bob', setPieceShots: 2 },
    { player: 'Carol', setPieceShots: 1 }
  ]);
});

test('playerSetPieceShots: empty input', () => {
  assert.deepStrictEqual(playerSetPieceShots([]), []);
});

test('playerSetPieceShots: non-array input', () => {
  assert.deepStrictEqual(playerSetPieceShots(null), []);
  assert.deepStrictEqual(playerSetPieceShots(undefined), []);
  assert.deepStrictEqual(playerSetPieceShots('events'), []);
  assert.deepStrictEqual(playerSetPieceShots({ player: 'Alice', type: 'shot', playPattern: 'from corner' }), []);
  assert.deepStrictEqual(playerSetPieceShots(42), []);
});

test('playerSetPieceShots: inputs not mutated', () => {
  const events = [
    { player: 'Alice', type: 'shot', playPattern: 'from corner' },
    { player: 'Bob', type: 'shot', playPattern: 'regular play' }
  ];
  const result = playerSetPieceShots(events);
  assert.deepStrictEqual(result, [{ player: 'Alice', setPieceShots: 1 }]);
  assert.deepStrictEqual(events, [
    { player: 'Alice', type: 'shot', playPattern: 'from corner' },
    { player: 'Bob', type: 'shot', playPattern: 'regular play' }
  ]);
});
