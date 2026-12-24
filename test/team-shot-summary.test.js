const test = require('node:test');
const assert = require('node:assert/strict');
const { teamShotSummary } = require('../src/lib/team-shot-summary');

test('basic shot and goal counting', () => {
  const events = [
    { team: 'A', type: 'Shot', outcome: 'Goal', xg: 0.5 },
    { team: 'A', type: 'Shot', outcome: 'Off Target', xg: 0.2 },
    { team: 'B', type: 'Shot', outcome: 'Goal', xg: 0.7 }
  ];
  const res = teamShotSummary(events);
  assert.deepStrictEqual(res, [
    { team: 'A', shots: 2, goals: 1, xg: 0.7 },
    { team: 'B', shots: 1, goals: 1, xg: 0.7 }
  ]);
});

test('xg rounding to two decimals', () => {
  const events = [
    { team: 'C', type: 'Shot', outcome: 'Goal', xg: 0.1234 },
    { team: 'C', type: 'Shot', outcome: 'Off Target', xg: 0.5678 }
  ];
  const res = teamShotSummary(events);
  assert.deepStrictEqual(res, [{ team: 'C', shots: 2, goals: 1, xg: 0.69 }]);
});

test('ignore non‑finite xg values', () => {
  const events = [
    { team: 'D', type: 'Shot', outcome: 'Goal', xg: NaN },
    { team: 'D', type: 'Shot', outcome: 'Goal', xg: Infinity },
    { team: 'D', type: 'Shot', outcome: 'Goal', xg: 0.4 }
  ];
  const res = teamShotSummary(events);
  assert.deepStrictEqual(res, [{ team: 'D', shots: 3, goals: 3, xg: 0.4 }]);
});

test('teams are sorted alphabetically', () => {
  const events = [
    { team: 'Z', type: 'Shot', outcome: 'Goal', xg: 0.1 },
    { team: 'A', type: 'Shot', outcome: 'Goal', xg: 0.2 }
  ];
  const res = teamShotSummary(events);
  assert.deepStrictEqual(
    res.map((r) => r.team),
    ['A', 'Z']
  );
});

test('ignore events with missing or empty team', () => {
  const events = [
    { team: '', type: 'Shot', outcome: 'Goal', xg: 0.1 },
    { type: 'Shot', outcome: 'Goal', xg: 0.2 },
    { team: 'E', type: 'Shot', outcome: 'Goal', xg: 0.3 }
  ];
  const res = teamShotSummary(events);
  assert.deepStrictEqual(res, [{ team: 'E', shots: 1, goals: 1, xg: 0.3 }]);
});

test('ignore non‑shot events', () => {
  const events = [
    { team: 'F', type: 'Pass', outcome: 'Goal', xg: 0.5 },
    { team: 'F', type: 'Shot', outcome: 'Goal', xg: 0.5 }
  ];
  const res = teamShotSummary(events);
  assert.deepStrictEqual(res, [{ team: 'F', shots: 1, goals: 1, xg: 0.5 }]);
});

test('non‑array input returns empty array', () => {
  assert.deepStrictEqual(teamShotSummary(null), []);
  assert.deepStrictEqual(teamShotSummary({}), []);
});

test('input array is not mutated', () => {
  const events = [{ team: 'G', type: 'Shot', outcome: 'Goal', xg: 0.6 }];
  const copy = JSON.parse(JSON.stringify(events));
  teamShotSummary(events);
  assert.deepStrictEqual(events, copy);
});
