const assert = require('node:assert/strict');
const test = require('node:test');
const { freeKickShotCounts } = require('../src/lib/free-kick-shot-counts.js');

test('counts free kick shots per team', () => {
  const events = [
    { team: 'Arsenal', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Chelsea', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Arsenal', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Arsenal', type: 'Shot', shotType: 'Free Kick' }
  ];
  assert.deepEqual(freeKickShotCounts(events), [
    { team: 'Arsenal', freeKickShots: 3 },
    { team: 'Chelsea', freeKickShots: 1 }
  ]);
});

test('ignores other shot types', () => {
  const events = [
    { team: 'Arsenal', type: 'Shot', shotType: 'Open Play' },
    { team: 'Arsenal', type: 'Shot', shotType: 'Penalty' },
    { team: 'Arsenal', type: 'Shot', shotType: 'Corner' },
    { team: 'Arsenal', type: 'Shot' },
    { team: 'Arsenal', type: 'Shot', shotType: 'Free Kick' }
  ];
  assert.deepEqual(freeKickShotCounts(events), [{ team: 'Arsenal', freeKickShots: 1 }]);
});

test('ignores non-shot events', () => {
  const events = [
    { team: 'Arsenal', type: 'Pass', shotType: 'Free Kick' },
    { team: 'Arsenal', type: 'Pressure', shotType: 'Free Kick' },
    { team: 'Arsenal', shotType: 'Free Kick' },
    { team: 'Arsenal', type: 'Shot', shotType: 'Free Kick' }
  ];
  assert.deepEqual(freeKickShotCounts(events), [{ team: 'Arsenal', freeKickShots: 1 }]);
});

test('ignores events with missing or empty team', () => {
  const events = [
    { team: '', type: 'Shot', shotType: 'Free Kick' },
    { team: '   ', type: 'Shot', shotType: 'Free Kick' },
    { team: null, type: 'Shot', shotType: 'Free Kick' },
    { team: 42, type: 'Shot', shotType: 'Free Kick' },
    { type: 'Shot', shotType: 'Free Kick' },
    { team: 'Liverpool', type: 'Shot', shotType: 'Free Kick' }
  ];
  assert.deepEqual(freeKickShotCounts(events), [{ team: 'Liverpool', freeKickShots: 1 }]);
});

test('orders results by freeKickShots descending', () => {
  const events = [
    { team: 'Low FC', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Mid FC', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Mid FC', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Top FC', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Top FC', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Top FC', type: 'Shot', shotType: 'Free Kick' }
  ];
  assert.deepEqual(freeKickShotCounts(events), [
    { team: 'Top FC', freeKickShots: 3 },
    { team: 'Mid FC', freeKickShots: 2 },
    { team: 'Low FC', freeKickShots: 1 }
  ]);
});

test('breaks ties by team ascending', () => {
  const events = [
    { team: 'Zeta', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Beta', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Alpha', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Zeta', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Alpha', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Beta', type: 'Shot', shotType: 'Free Kick' }
  ];
  assert.deepEqual(freeKickShotCounts(events), [
    { team: 'Alpha', freeKickShots: 2 },
    { team: 'Beta', freeKickShots: 2 },
    { team: 'Zeta', freeKickShots: 2 }
  ]);
});

test('returns empty array for non-array inputs', () => {
  for (const input of [null, undefined, {}, 'Shot', 123, true, Number.NaN]) {
    assert.deepEqual(freeKickShotCounts(input), []);
  }
});

test('does not mutate input array or event objects', () => {
  const events = [
    { team: 'Zeta', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Alpha', type: 'Shot', shotType: 'Free Kick' },
    { team: 'Alpha', type: 'Pass', shotType: 'Open Play' }
  ];
  const snapshot = JSON.parse(JSON.stringify(events));
  freeKickShotCounts(events);
  assert.deepEqual(events, snapshot);
});

test('handles empty array and malformed non-object entries', () => {
  assert.deepEqual(freeKickShotCounts([]), []);
  const events = [null, undefined, 'bad', 123, { team: 'Napoli', type: 'Shot', shotType: 'Free Kick' }];
  assert.deepEqual(freeKickShotCounts(events), [{ team: 'Napoli', freeKickShots: 1 }]);
});
