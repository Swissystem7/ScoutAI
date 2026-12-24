const test = require('node:test');
const assert = require('node:assert/strict');
const { playerDribbleCounts } = require('../src/lib/player-dribble-counts');

test('returns empty array for non‑array input', () => {
  assert.deepEqual(playerDribbleCounts(null), []);
  assert.deepEqual(playerDribbleCounts(undefined), []);
  assert.deepEqual(playerDribbleCounts(42), []);
});

test('returns empty array for empty input', () => {
  assert.deepEqual(playerDribbleCounts([]), []);
});

test('counts successful and failed dribbles per player', () => {
  const events = [
    { playerId: 1, type: 'Dribble', outcome: 'Complete' },
    { playerId: 1, type: 'Dribble', outcome: 'Incomplete' },
    { playerId: 2, type: 'Dribble', outcome: 'Complete' },
    { playerId: 2, type: 'Dribble', outcome: 'Complete' },
    { playerId: 2, type: 'Dribble', outcome: 'Lost' }
  ];
  const expected = [
    { playerId: 1, successful: 1, failed: 1 },
    { playerId: 2, successful: 2, failed: 1 }
  ];
  assert.deepEqual(playerDribbleCounts(events), expected);
});

test('ignores non‑dribble events and events without playerId', () => {
  const events = [
    { playerId: 1, type: 'Pass', outcome: 'Complete' },
    { type: 'Dribble', outcome: 'Complete' }, // missing playerId
    { playerId: 2, type: 'Dribble', outcome: 'Complete' }
  ];
  const expected = [{ playerId: 2, successful: 1, failed: 0 }];
  assert.deepEqual(playerDribbleCounts(events), expected);
});

test('missing outcome counts as failed', () => {
  const events = [
    { playerId: 3, type: 'Dribble' },
    { playerId: 3, type: 'Dribble', outcome: 'Complete' }
  ];
  const expected = [{ playerId: 3, successful: 1, failed: 1 }];
  assert.deepEqual(playerDribbleCounts(events), expected);
});

test('results are sorted by playerId ascending', () => {
  const events = [
    { playerId: 5, type: 'Dribble', outcome: 'Complete' },
    { playerId: 2, type: 'Dribble', outcome: 'Incomplete' },
    { playerId: 4, type: 'Dribble', outcome: 'Complete' }
  ];
  const result = playerDribbleCounts(events);
  const playerIds = result.map((r) => r.playerId);
  assert.deepEqual(playerIds, [2, 4, 5]);
});

test('does not mutate the input array', () => {
  const events = [
    { playerId: 1, type: 'Dribble', outcome: 'Complete' },
    { playerId: 1, type: 'Dribble', outcome: 'Incomplete' }
  ];
  const copy = JSON.parse(JSON.stringify(events));
  playerDribbleCounts(events);
  assert.deepEqual(events, copy);
});
