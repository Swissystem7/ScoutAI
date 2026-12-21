import test from 'node:test';
import assert from 'node:assert/strict';
import { playerPassAccuracy } from '../src/lib/player-pass-accuracy.js';

test('returns empty array for non‑array input', () => {
  assert.deepStrictEqual(playerPassAccuracy(null), []);
  assert.deepStrictEqual(playerPassAccuracy(undefined), []);
  assert.deepStrictEqual(playerPassAccuracy({}), []);
});

test('ignores invalid events and non‑pass types', () => {
  const events = [
    { player: 'Alice', type: 'Pass', completed: true },
    { player: 'Bob', type: 'SHOT', completed: true }, // wrong type
    { player: '', type: 'pass', completed: true }, // empty player
    { player: 'Carol', type: 'pass', completed: 'yes' }, // non‑boolean completed
    { player: 'Dave', type: 'pass' } // missing completed
  ];
  const result = playerPassAccuracy(events);
  assert.deepStrictEqual(result, [
    { player: 'Alice', attempted: 1, completed: 1, accuracy: 1 }
  ]);
});

test('aggregates attempts and completions per player', () => {
  const events = [
    { player: 'Alice', type: 'pass', completed: true },
    { player: 'Alice', type: 'PASS', completed: false },
    { player: 'Bob', type: 'Pass', completed: true },
    { player: 'Bob', type: 'pass', completed: true },
    { player: 'Bob', type: 'pass', completed: false }
  ];
  const result = playerPassAccuracy(events);
  assert.deepStrictEqual(result, [
    { player: 'Bob', attempted: 3, completed: 2, accuracy: 0.667 },
    { player: 'Alice', attempted: 2, completed: 1, accuracy: 0.5 }
  ]);
});

test('rounds accuracy to three decimal places', () => {
  const events = [
    { player: 'Eve', type: 'pass', completed: true },
    { player: 'Eve', type: 'pass', completed: false },
    { player: 'Eve', type: 'pass', completed: false }
  ];
  const result = playerPassAccuracy(events);
  // 1/3 = 0.333333… rounded to 0.333
  assert.deepStrictEqual(result, [
    { player: 'Eve', attempted: 3, completed: 1, accuracy: 0.333 }
  ]);
});

test('sorts by accuracy descending then player name ascending', () => {
  const events = [
    { player: 'Zara', type: 'pass', completed: true },
    { player: 'Zara', type: 'pass', completed: false },
    { player: 'Anna', type: 'pass', completed: true },
    { player: 'Anna', type: 'pass', completed: false }
  ];
  const result = playerPassAccuracy(events);
  // Both have 0.5 accuracy; Anna should come before Zara alphabetically.
  assert.deepStrictEqual(result, [
    { player: 'Anna', attempted: 2, completed: 1, accuracy: 0.5 },
    { player: 'Zara', attempted: 2, completed: 1, accuracy: 0.5 }
  ]);
});

test('does not mutate the original events array', () => {
  const events = [
    { player: 'Mike', type: 'pass', completed: true },
    { player: 'Mike', type: 'pass', completed: false }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerPassAccuracy(events);
  assert.deepStrictEqual(events, copy);
});
