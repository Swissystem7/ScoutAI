const assert = require('node:assert/strict');
const test = require('node:test');
const { playerKeyPasses } = require('../src/lib/player-key-passes.js');

test('counts key passes per player', () => {
  const events = [
    { player: 'Alice', type: 'pass', keyPass: true },
    { player: 'Alice', type: 'pass', keyPass: true },
    { player: 'Bob', type: 'pass', keyPass: true }
  ];
  assert.deepEqual(playerKeyPasses(events), [
    { player: 'Alice', keyPasses: 2 },
    { player: 'Bob', keyPasses: 1 }
  ]);
});

test('matches type case-insensitively', () => {
  const events = [
    { player: 'Alice', type: 'Pass', keyPass: true },
    { player: 'Alice', type: 'PASS', keyPass: true },
    { player: 'Alice', type: 'pAsS', keyPass: true }
  ];
  assert.deepEqual(playerKeyPasses(events), [{ player: 'Alice', keyPasses: 3 }]);
});

test('ignores non-key passes', () => {
  const events = [
    { player: 'Alice', type: 'pass', keyPass: false },
    { player: 'Alice', type: 'pass', keyPass: true }
  ];
  assert.deepEqual(playerKeyPasses(events), [{ player: 'Alice', keyPasses: 1 }]);
});

test('ignores other types even when keyPass is true', () => {
  const events = [
    { player: 'Alice', type: 'shot', keyPass: true },
    { player: 'Alice', type: 'dribble', keyPass: true },
    { player: 'Alice', type: 'pass', keyPass: true }
  ];
  assert.deepEqual(playerKeyPasses(events), [{ player: 'Alice', keyPasses: 1 }]);
});

test('ignores non-boolean keyPass values', () => {
  const events = [
    { player: 'Alice', type: 'pass', keyPass: 'true' },
    { player: 'Alice', type: 'pass', keyPass: 1 },
    { player: 'Alice', type: 'pass', keyPass: null },
    { player: 'Alice', type: 'pass' },
    { player: 'Alice', type: 'pass', keyPass: true }
  ];
  assert.deepEqual(playerKeyPasses(events), [{ player: 'Alice', keyPasses: 1 }]);
});

test('ignores events with missing or invalid player', () => {
  const events = [
    { type: 'pass', keyPass: true },
    { player: '', type: 'pass', keyPass: true },
    { player: '   ', type: 'pass', keyPass: true },
    { player: null, type: 'pass', keyPass: true },
    { player: 42, type: 'pass', keyPass: true },
    null,
    'not-an-event',
    { player: 'Bob', type: 'pass', keyPass: true }
  ];
  assert.deepEqual(playerKeyPasses(events), [{ player: 'Bob', keyPasses: 1 }]);
});

test('orders by keyPasses descending then player ascending on ties', () => {
  const events = [
    { player: 'Charlie', type: 'pass', keyPass: true },
    { player: 'Alice', type: 'pass', keyPass: true },
    { player: 'Bob', type: 'pass', keyPass: true },
    { player: 'Bob', type: 'pass', keyPass: true },
    { player: 'Alice', type: 'pass', keyPass: true }
  ];
  assert.deepEqual(playerKeyPasses(events), [
    { player: 'Alice', keyPasses: 2 },
    { player: 'Bob', keyPasses: 2 },
    { player: 'Charlie', keyPasses: 1 }
  ]);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerKeyPasses([]), []);
});

test('returns empty array for non-array input', () => {
  for (const input of [undefined, null, {}, 'events', 42, true]) {
    assert.deepEqual(playerKeyPasses(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { player: 'Alice', type: 'pass', keyPass: true },
    { player: 'Bob', type: 'pass', keyPass: false },
    { player: 'Alice', type: 'Pass', keyPass: true }
  ];
  const snapshot = structuredClone(events);
  playerKeyPasses(events);
  assert.deepEqual(events, snapshot);
});
