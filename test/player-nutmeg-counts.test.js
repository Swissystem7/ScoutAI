const assert = require('node:assert/strict');
const test = require('node:test');
const { playerNutmegCounts } = require('../src/lib/player-nutmeg-counts.js');

test('counts nutmegs per player', () => {
  const events = [
    { player: 'Alice', type: 'dribble', nutmeg: true },
    { player: 'Alice', type: 'dribble', nutmeg: true },
    { player: 'Bob', type: 'dribble', nutmeg: true }
  ];
  assert.deepEqual(playerNutmegCounts(events), [
    { player: 'Alice', nutmegs: 2 },
    { player: 'Bob', nutmegs: 1 }
  ]);
});

test('does not count dribble events without nutmeg', () => {
  const events = [
    { player: 'Alice', type: 'dribble' },
    { player: 'Alice', type: 'dribble', nutmeg: undefined },
    { player: 'Bob', type: 'dribble', nutmeg: true }
  ];
  assert.deepEqual(playerNutmegCounts(events), [{ player: 'Bob', nutmegs: 1 }]);
});

test('does not count events with nutmeg false', () => {
  const events = [
    { player: 'Alice', type: 'dribble', nutmeg: false },
    { player: 'Alice', type: 'dribble', nutmeg: true }
  ];
  assert.deepEqual(playerNutmegCounts(events), [{ player: 'Alice', nutmegs: 1 }]);
});

test('matches type case-insensitively', () => {
  const events = [
    { player: 'Alice', type: 'Dribble', nutmeg: true },
    { player: 'Alice', type: 'DRIBBLE', nutmeg: true },
    { player: 'Alice', type: 'DrIbBlE', nutmeg: true }
  ];
  assert.deepEqual(playerNutmegCounts(events), [{ player: 'Alice', nutmegs: 3 }]);
});

test('ignores other event types', () => {
  const events = [
    { player: 'Alice', type: 'pass', nutmeg: true },
    { player: 'Alice', type: 'shot', nutmeg: true },
    { player: 'Alice', type: 'dribble', nutmeg: true }
  ];
  assert.deepEqual(playerNutmegCounts(events), [{ player: 'Alice', nutmegs: 1 }]);
});

test('ignores events with missing or invalid player', () => {
  const events = [
    { type: 'dribble', nutmeg: true },
    { player: '', type: 'dribble', nutmeg: true },
    { player: '   ', type: 'dribble', nutmeg: true },
    { player: null, type: 'dribble', nutmeg: true },
    { player: 42, type: 'dribble', nutmeg: true },
    null,
    'dribble',
    { player: 'Alice', type: 'dribble', nutmeg: true }
  ];
  assert.deepEqual(playerNutmegCounts(events), [{ player: 'Alice', nutmegs: 1 }]);
});

test('orders by nutmegs descending and breaks ties by player ascending', () => {
  const events = [
    { player: 'Charlie', type: 'dribble', nutmeg: true },
    { player: 'Alice', type: 'dribble', nutmeg: true },
    { player: 'Bob', type: 'dribble', nutmeg: true },
    { player: 'Bob', type: 'dribble', nutmeg: true },
    { player: 'Charlie', type: 'dribble', nutmeg: true }
  ];
  assert.deepEqual(playerNutmegCounts(events), [
    { player: 'Bob', nutmegs: 2 },
    { player: 'Charlie', nutmegs: 2 },
    { player: 'Alice', nutmegs: 1 }
  ]);
});

test('handles empty input array', () => {
  assert.deepEqual(playerNutmegCounts([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'dribble', 123, true]) {
    assert.deepEqual(playerNutmegCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = Object.freeze([
    Object.freeze({ player: 'Bob', type: 'dribble', nutmeg: true }),
    Object.freeze({ player: 'Alice', type: 'dribble', nutmeg: true }),
    Object.freeze({ player: 'Alice', type: 'dribble', nutmeg: true }),
    Object.freeze({ player: 'Alice', type: 'pass', nutmeg: true })
  ]);
  const snapshot = JSON.parse(JSON.stringify(events));
  const result = playerNutmegCounts(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { player: 'Alice', nutmegs: 2 },
    { player: 'Bob', nutmegs: 1 }
  ]);
});
