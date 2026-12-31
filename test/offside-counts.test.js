import test from 'node:test';
import assert from 'node:assert/strict';
import { offsideCounts } from '../src/lib/offside-counts.js';

// Helper to deep‑clone an array (used to verify immutability).
function cloneDeep(arr) {
  return JSON.parse(JSON.stringify(arr));
}

test('counts offsides per team', () => {
  const events = [
    { type: 'Offside', team: 'Alpha' },
    { type: 'Offside', team: 'Beta' },
    { type: 'Offside', team: 'Alpha' }
  ];
  const result = offsideCounts(events);
  assert.deepEqual(result, [
    { team: 'Alpha', offsides: 2 },
    { team: 'Beta', offsides: 1 }
  ]);
});

test('ignores non‑Offside types', () => {
  const events = [
    { type: 'Shot', team: 'Alpha' },
    { type: 'Pass', team: 'Beta' },
    { type: 'Offside', team: 'Gamma' }
  ];
  const result = offsideCounts(events);
  assert.deepEqual(result, [{ team: 'Gamma', offsides: 1 }]);
});

test('ignores events with missing or empty team', () => {
  const events = [
    { type: 'Offside' },
    { type: 'Offside', team: '' },
    { type: 'Offside', team: null },
    { type: 'Offside', team: 'Delta' }
  ];
  const result = offsideCounts(events);
  assert.deepEqual(result, [{ team: 'Delta', offsides: 1 }]);
});

test('sorts by offsides descending then team ascending', () => {
  const events = [
    { type: 'Offside', team: 'Zeta' },
    { type: 'Offside', team: 'Alpha' },
    { type: 'Offside', team: 'Alpha' },
    { type: 'Offside', team: 'Beta' },
    { type: 'Offside', team: 'Beta' }
  ];
  const result = offsideCounts(events);
  assert.deepEqual(result, [
    { team: 'Alpha', offsides: 2 },
    { team: 'Beta', offsides: 2 },
    { team: 'Zeta', offsides: 1 }
  ]);
});

test('ties are ordered by team name ascending', () => {
  const events = [
    { type: 'Offside', team: 'Bravo' },
    { type: 'Offside', team: 'Alpha' }
  ];
  const result = offsideCounts(events);
  assert.deepEqual(result, [
    { team: 'Alpha', offsides: 1 },
    { team: 'Bravo', offsides: 1 }
  ]);
});

test('empty array returns empty result', () => {
  const result = offsideCounts([]);
  assert.deepEqual(result, []);
});

test('non‑array input returns empty result', () => {
  assert.deepEqual(offsideCounts(null), []);
  assert.deepEqual(offsideCounts(undefined), []);
  assert.deepEqual(offsideCounts({}), []);
});

test('function does not mutate the input array', () => {
  const events = [
    { type: 'Offside', team: 'Alpha' },
    { type: 'Offside', team: 'Beta' }
  ];
  const before = cloneDeep(events);
  offsideCounts(events);
  assert.deepEqual(events, before);
});
