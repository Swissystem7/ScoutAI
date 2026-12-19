const assert = require('node:assert/strict');
const test = require('node:test');
const { pressureCounts } = require('../src/lib/pressure-counts.js');

test('counts pressures applied per player correctly', () => {
  const events = [
    { playerId: 1, type: { name: 'Pressure' }, minute: 10 },
    { playerId: 1, type: { name: 'Pressure' }, minute: 25 },
    { playerId: 2, type: { name: 'Pressure' }, minute: 5 }
  ];
  const res = pressureCounts(events);
  assert.deepEqual(res, [
    { playerId: 1, pressures: 2, lastMinute: 25 },
    { playerId: 2, pressures: 1, lastMinute: 5 }
  ]);
});

test('tracks last minute as largest finite minute', () => {
  const events = [
    { playerId: 10, type: 'Pressure', minute: 12 },
    { playerId: 10, type: 'Pressure', minute: 89 },
    { playerId: 10, type: 'Pressure', minute: 45 }
  ];
  const res = pressureCounts(events);
  assert.deepEqual(res, [
    { playerId: 10, pressures: 3, lastMinute: 89 }
  ]);
});

test('missing or non-finite minute gives null lastMinute when no valid minute exists', () => {
  const events = [
    { playerId: 5, type: 'Pressure', minute: undefined },
    { playerId: 5, type: 'Pressure', minute: null },
    { playerId: 5, type: 'Pressure', minute: '30' },
    { playerId: 5, type: 'Pressure', minute: Number.NaN }
  ];
  const res = pressureCounts(events);
  assert.deepEqual(res, [
    { playerId: 5, pressures: 4, lastMinute: null }
  ]);
});

test('ordering by pressures descending', () => {
  const events = [
    { playerId: 1, type: 'Pressure', minute: 10 },
    { playerId: 2, type: 'Pressure', minute: 10 },
    { playerId: 2, type: 'Pressure', minute: 20 },
    { playerId: 3, type: 'Pressure', minute: 10 },
    { playerId: 3, type: 'Pressure', minute: 20 },
    { playerId: 3, type: 'Pressure', minute: 30 }
  ];
  const res = pressureCounts(events);
  assert.deepEqual(res, [
    { playerId: 3, pressures: 3, lastMinute: 30 },
    { playerId: 2, pressures: 2, lastMinute: 20 },
    { playerId: 1, pressures: 1, lastMinute: 10 }
  ]);
});

test('tie by pressures is broken by playerId ascending', () => {
  const events = [
    { playerId: 20, type: 'Pressure', minute: 10 },
    { playerId: 10, type: 'Pressure', minute: 15 },
    { playerId: 15, type: 'Pressure', minute: 12 }
  ];
  const res = pressureCounts(events);
  assert.deepEqual(res, [
    { playerId: 10, pressures: 1, lastMinute: 15 },
    { playerId: 15, pressures: 1, lastMinute: 12 },
    { playerId: 20, pressures: 1, lastMinute: 10 }
  ]);
});

test('non-pressure events are ignored', () => {
  const events = [
    { playerId: 1, type: 'Pressure', minute: 10 },
    { playerId: 1, type: { name: 'Shot' }, minute: 15 },
    { playerId: 1, type: 'Pass', minute: 20 }
  ];
  const res = pressureCounts(events);
  assert.deepEqual(res, [
    { playerId: 1, pressures: 1, lastMinute: 10 }
  ]);
});

test('missing playerId or non-object events are ignored', () => {
  const events = [
    null,
    'not an event',
    { type: 'Pressure', minute: 10 },
    { playerId: null, type: 'Pressure', minute: 15 },
    { playerId: undefined, type: 'Pressure', minute: 20 },
    { playerId: 7, type: 'Pressure', minute: 40 }
  ];
  const res = pressureCounts(events);
  assert.deepEqual(res, [
    { playerId: 7, pressures: 1, lastMinute: 40 }
  ]);
});

test('non-array input returns empty array', () => {
  for (const input of [undefined, null, {}, 'string', 123]) {
    assert.deepEqual(pressureCounts(input), []);
  }
});
