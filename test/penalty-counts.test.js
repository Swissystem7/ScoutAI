const assert = require('node:assert/strict');
const test = require('node:test');
const { penaltyCounts } = require('../src/lib/penalty-counts.js');

test('counts penalties taken per team', () => {
  const events = [
    { team: 'Blue FC', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: 'Red United', type: 'Shot', shotType: 'Penalty', outcome: 'Saved' },
    { team: 'Blue FC', type: 'Shot', shotType: 'Penalty', outcome: 'Off T' }
  ];
  assert.deepEqual(penaltyCounts(events), [
    { team: 'Blue FC', penalties: 2, scored: 1 },
    { team: 'Red United', penalties: 1, scored: 0 }
  ]);
});

test('counts scored penalties where outcome is Goal', () => {
  const events = [
    { team: 'Alpha', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: 'Alpha', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: 'Beta', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' }
  ];
  assert.deepEqual(penaltyCounts(events), [
    { team: 'Alpha', penalties: 2, scored: 2 },
    { team: 'Beta', penalties: 1, scored: 1 }
  ]);
});

test('missed, saved, or non-Goal penalties are counted as taken but not scored', () => {
  const events = [
    { team: 'City', type: 'Shot', shotType: 'Penalty', outcome: 'Saved' },
    { team: 'City', type: 'Shot', shotType: 'Penalty', outcome: 'Post' },
    { team: 'City', type: 'Shot', shotType: 'Penalty', outcome: 'Wayward' },
    { team: 'City', type: 'Shot', shotType: 'Penalty', outcome: 'goal' },
    { team: 'City', type: 'Shot', shotType: 'Penalty' }
  ];
  assert.deepEqual(penaltyCounts(events), [{ team: 'City', penalties: 5, scored: 0 }]);
});

test('ignores non-penalty shots and non-shot events', () => {
  const events = [
    { team: 'Blue FC', type: 'Shot', shotType: 'Open Play', outcome: 'Goal' },
    { team: 'Blue FC', type: 'Shot', shotType: 'Free Kick', outcome: 'Goal' },
    { team: 'Blue FC', type: 'Shot', outcome: 'Goal' },
    { team: 'Blue FC', type: 'Pass', shotType: 'Penalty', outcome: 'Goal' },
    { team: 'Red United', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' }
  ];
  assert.deepEqual(penaltyCounts(events), [{ team: 'Red United', penalties: 1, scored: 1 }]);
});

test('ignores events with missing, empty, or invalid team and malformed entries', () => {
  const events = [
    null,
    undefined,
    'bad event',
    { type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: '', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: '   ', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: null, type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: 123, type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: 'Valid FC', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' }
  ];
  assert.deepEqual(penaltyCounts(events), [{ team: 'Valid FC', penalties: 1, scored: 1 }]);
});

test('sorts by penalties descending and breaks ties by team name ascending', () => {
  const events = [
    { team: 'Zeta', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: 'Zeta', type: 'Shot', shotType: 'Penalty', outcome: 'Saved' },
    { team: 'Alpha', type: 'Shot', shotType: 'Penalty', outcome: 'Saved' },
    { team: 'Alpha', type: 'Shot', shotType: 'Penalty', outcome: 'Saved' },
    { team: 'Gamma', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: 'Beta', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: 'Beta', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: 'Beta', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' }
  ];
  assert.deepEqual(penaltyCounts(events), [
    { team: 'Beta', penalties: 3, scored: 3 },
    { team: 'Alpha', penalties: 2, scored: 0 },
    { team: 'Zeta', penalties: 2, scored: 1 },
    { team: 'Gamma', penalties: 1, scored: 1 }
  ]);
});

test('returns an empty array for non-array input or empty array', () => {
  for (const input of [undefined, null, {}, 'events', 42, true, []]) {
    assert.deepEqual(penaltyCounts(input), []);
  }
});

test('does not mutate the input array or its event objects', () => {
  const events = [
    { team: 'B Team', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' },
    { team: 'A Team', type: 'Shot', shotType: 'Penalty', outcome: 'Saved' }
  ];
  const snapshot = structuredClone(events);
  Object.freeze(events);
  for (const event of events) {
    Object.freeze(event);
  }

  const result = penaltyCounts(events);
  assert.deepEqual(events, snapshot);
  assert.deepEqual(result, [
    { team: 'A Team', penalties: 1, scored: 0 },
    { team: 'B Team', penalties: 1, scored: 1 }
  ]);
});
