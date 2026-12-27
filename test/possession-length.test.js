const assert = require('node:assert/strict');
const test = require('node:test');
const { possessionLength } = require('../src/lib/possession-length.js');

test('sum per possession: multiple events with the same team and possession have their durations summed', () => {
  const events = [
    { team: 'Alpha FC', possession: 1, duration: 4.5 },
    { team: 'Alpha FC', possession: 1, duration: 3.2 },
    { team: 'Alpha FC', possession: 2, duration: 10.0 }
  ];
  const result = possessionLength(events);
  assert.deepEqual(result, [
    {
      team: 'Alpha FC',
      possessions: 2,
      totalSeconds: 17.7,
      averageSeconds: 8.85
    }
  ]);
});

test('average per team: averageSeconds is calculated as totalSeconds divided by distinct possessions', () => {
  const events = [
    { team: 'Beta FC', possession: 'p1', duration: 10 },
    { team: 'Beta FC', possession: 'p2', duration: 20 },
    { team: 'Beta FC', possession: 'p3', duration: 30 }
  ];
  const result = possessionLength(events);
  assert.deepEqual(result, [
    {
      team: 'Beta FC',
      possessions: 3,
      totalSeconds: 60,
      averageSeconds: 20
    }
  ]);
});

test('rounding: totals and averages are rounded to 2 decimal places', () => {
  const events = [
    { team: 'Gamma FC', possession: 1, duration: 10.111 },
    { team: 'Gamma FC', possession: 2, duration: 20.222 }
  ];
  const result = possessionLength(events);
  assert.deepEqual(result, [
    {
      team: 'Gamma FC',
      possessions: 2,
      totalSeconds: 30.33,
      averageSeconds: 15.17
    }
  ]);
});

test('several teams sorted: results are sorted by team name ascending', () => {
  const events = [
    { team: 'Zebra United', possession: 1, duration: 5 },
    { team: 'Delta FC', possession: 1, duration: 8 },
    { team: 'Alpha City', possession: 1, duration: 12 }
  ];
  const result = possessionLength(events);
  assert.deepEqual(result, [
    { team: 'Alpha City', possessions: 1, totalSeconds: 12, averageSeconds: 12 },
    { team: 'Delta FC', possessions: 1, totalSeconds: 8, averageSeconds: 8 },
    { team: 'Zebra United', possessions: 1, totalSeconds: 5, averageSeconds: 5 }
  ]);
});

test('missing team ignored: entries with missing team name or invalid team structure are ignored', () => {
  const events = [
    { team: 'Valid Team', possession: 1, duration: 10 },
    { possession: 1, duration: 5 },
    { team: '', possession: 1, duration: 7 },
    { team: null, possession: 1, duration: 8 },
    { team: { name: '' }, possession: 1, duration: 9 },
    { team: { name: 'Object Team' }, possession: 1, duration: 15 }
  ];
  const result = possessionLength(events);
  assert.deepEqual(result, [
    { team: 'Object Team', possessions: 1, totalSeconds: 15, averageSeconds: 15 },
    { team: 'Valid Team', possessions: 1, totalSeconds: 10, averageSeconds: 10 }
  ]);
});

test('invalid duration ignored: negative, non-numeric, NaN, Infinity, and missing durations are ignored', () => {
  const events = [
    { team: 'Team X', possession: 1, duration: 10 },
    { team: 'Team X', possession: 2, duration: -5 },
    { team: 'Team X', possession: 3, duration: '12' },
    { team: 'Team X', possession: 4, duration: Number.NaN },
    { team: 'Team X', possession: 5, duration: Number.POSITIVE_INFINITY },
    { team: 'Team X', possession: 6 }
  ];
  const result = possessionLength(events);
  assert.deepEqual(result, [{ team: 'Team X', possessions: 1, totalSeconds: 10, averageSeconds: 10 }]);
});

test('non-array input: returns empty array for non-array inputs', () => {
  for (const input of [undefined, null, {}, 'string', 123, true]) {
    assert.deepEqual(possessionLength(input), []);
  }
});

test('inputs not mutated: original events array and event objects are not modified', () => {
  const events = [
    { team: 'Team M', possession: 1, duration: 10 },
    { team: 'Team M', possession: 2, duration: 20 }
  ];
  const clone = JSON.parse(JSON.stringify(events));
  possessionLength(events);
  assert.deepEqual(events, clone);
});
