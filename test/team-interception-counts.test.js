const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { teamInterceptionCounts } = require('../src/lib/team-interception-counts');

describe('teamInterceptionCounts', () => {
  test('counts interceptions per team correctly', () => {
    const events = [
      { team: 'Alpha', type: 'Interception' },
      { team: 'Beta', type: 'Interception' },
      { team: 'Alpha', type: 'Interception' }
    ];
    const result = teamInterceptionCounts(events);
    assert.deepStrictEqual(result, [
      { team: 'Alpha', interceptions: 2 },
      { team: 'Beta', interceptions: 1 }
    ]);
  });

  test('ignores non‑interception types', () => {
    const events = [
      { team: 'Alpha', type: 'Shot' },
      { team: 'Beta', type: 'Pass' },
      { team: 'Alpha', type: 'Interception' }
    ];
    const result = teamInterceptionCounts(events);
    assert.deepStrictEqual(result, [{ team: 'Alpha', interceptions: 1 }]);
  });

  test('ignores events without a valid team', () => {
    const events = [
      { type: 'Interception' },
      { team: '', type: 'Interception' },
      { team: null, type: 'Interception' },
      { team: 'Gamma', type: 'Interception' }
    ];
    const result = teamInterceptionCounts(events);
    assert.deepStrictEqual(result, [{ team: 'Gamma', interceptions: 1 }]);
  });

  test('sorts by interceptions descending then team name ascending', () => {
    const events = [
      { team: 'Beta', type: 'Interception' },
      { team: 'Alpha', type: 'Interception' },
      { team: 'Beta', type: 'Interception' },
      { team: 'Alpha', type: 'Interception' },
      { team: 'Gamma', type: 'Interception' }
    ];
    const result = teamInterceptionCounts(events);
    assert.deepStrictEqual(result, [
      { team: 'Alpha', interceptions: 2 },
      { team: 'Beta', interceptions: 2 },
      { team: 'Gamma', interceptions: 1 }
    ]);
  });

  test('returns empty array for empty input', () => {
    assert.deepStrictEqual(teamInterceptionCounts([]), []);
  });

  test('returns empty array for non‑array input', () => {
    assert.deepStrictEqual(teamInterceptionCounts(null), []);
    assert.deepStrictEqual(teamInterceptionCounts(undefined), []);
    assert.deepStrictEqual(teamInterceptionCounts(42), []);
  });

  test('does not mutate the input array', () => {
    const events = [
      { team: 'Alpha', type: 'Interception' },
      { team: 'Beta', type: 'Interception' }
    ];
    const copy = JSON.parse(JSON.stringify(events));
    teamInterceptionCounts(events);
    assert.deepStrictEqual(events, copy);
  });

  test('handles a single team correctly', () => {
    const events = [
      { team: 'Solo', type: 'Interception' },
      { team: 'Solo', type: 'Interception' },
      { team: 'Solo', type: 'Interception' }
    ];
    const result = teamInterceptionCounts(events);
    assert.deepStrictEqual(result, [{ team: 'Solo', interceptions: 3 }]);
  });
});
