const assert = require('node:assert/strict');
const test = require('node:test');
const SZ = require('../src/lib/shot-zones.js');

test('classifyShotZone correctly identifies each standard zone', () => {
  assert.equal(SZ.classifyShotZone([116, 40]), 'six-yard');
  assert.equal(SZ.classifyShotZone([105, 40]), 'penalty-area');
  assert.equal(SZ.classifyShotZone([90, 40]), 'central-outside');
  assert.equal(SZ.classifyShotZone([90, 10]), 'wide');
  assert.equal(SZ.classifyShotZone([70, 40]), 'long-range');
  assert.equal(SZ.classifyShotZone([50, 40]), 'long-range');
});

test('classifyShotZone handles exact boundaries (x=114, x=102, y=18, y=62, x=80)', () => {
  // x = 114, y = 40 -> six-yard (114 <= x <= 120, 30 <= y <= 50)
  assert.equal(SZ.classifyShotZone([114, 40]), 'six-yard');
  // x = 102, y = 40 -> penalty-area (102 <= x <= 120, 18 <= y <= 62, not six-yard)
  assert.equal(SZ.classifyShotZone([102, 40]), 'penalty-area');
  // y = 18, x = 90 -> central-outside (x >= 80, 18 <= y <= 62)
  assert.equal(SZ.classifyShotZone([90, 18]), 'central-outside');
  // y = 62, x = 90 -> central-outside
  assert.equal(SZ.classifyShotZone([90, 62]), 'central-outside');
  // x = 80, y = 40 -> central-outside
  assert.equal(SZ.classifyShotZone([80, 40]), 'central-outside');
  // x = 79.9, y = 40 -> long-range (x < 80)
  assert.equal(SZ.classifyShotZone([79.9, 40]), 'long-range');
  // y = 17.9, x = 90 -> wide (x >= 80 outside 18..62)
  assert.equal(SZ.classifyShotZone([90, 17.9]), 'wide');
  // y = 62.1, x = 90 -> wide
  assert.equal(SZ.classifyShotZone([90, 62.1]), 'wide');
});

test('classifyShotZone returns unknown for invalid locations', () => {
  const invalids = [
    undefined,
    null,
    '116,40',
    [116],
    [116, 40, 0],
    ['116', 40],
    [Number.NaN, 40],
    [116, Number.POSITIVE_INFINITY],
    [-1, 40],
    [121, 40],
    [100, -1],
    [100, 81]
  ];
  for (const loc of invalids) {
    assert.equal(SZ.classifyShotZone(loc), 'unknown', String(loc));
  }
});

test('summarizeShotZones counts shots and sums xG per zone correctly', () => {
  const events = [
    { type: { name: 'Shot' }, location: [116, 40], shot: { statsbomb_xg: 0.5 } },
    { type: { name: 'Shot' }, location: [115, 40], shot: { statsbomb_xg: 0.3 } },
    { type: { name: 'Shot' }, location: [105, 40], shot: { statsbomb_xg: 0.2 } },
    { type: { name: 'Shot' }, location: [90, 40], shot: { statsbomb_xg: 0.1 } },
    { type: { name: 'Shot' }, location: [50, 40], shot: { statsbomb_xg: 0.05 } }
  ];
  const summary = SZ.summarizeShotZones(events);
  assert.equal(summary.total, 5);
  assert.equal(summary.zones['six-yard'].shots, 2);
  assert.equal(summary.zones['six-yard'].xg, 0.8);
  assert.equal(summary.zones['penalty-area'].shots, 1);
  assert.equal(summary.zones['penalty-area'].xg, 0.2);
  assert.equal(summary.zones['central-outside'].shots, 1);
  assert.equal(summary.zones['central-outside'].xg, 0.1);
  assert.equal(summary.zones['long-range'].shots, 1);
  assert.equal(summary.zones['long-range'].xg, 0.05);
});

test('shotXg and summarizeShotZones handle bad xG (missing, string, negative, NaN) as 0', () => {
  const events = [
    { type: { name: 'Shot' }, location: [116, 40] }, // missing shot obj
    { type: { name: 'Shot' }, location: [116, 40], shot: null },
    { type: { name: 'Shot' }, location: [116, 40], shot: { statsbomb_xg: '0.4' } }, // string
    { type: { name: 'Shot' }, location: [116, 40], shot: { statsbomb_xg: -0.2 } }, // negative
    { type: { name: 'Shot' }, location: [116, 40], shot: { statsbomb_xg: Number.NaN } },
    { type: { name: 'Shot' }, location: [116, 40], shot: { statsbomb_xg: 0.25 } } // valid
  ];
  assert.equal(SZ.shotXg({ shot: { statsbomb_xg: '0.4' } }), 0);
  assert.equal(SZ.shotXg({ shot: { statsbomb_xg: -0.2 } }), 0);
  assert.equal(SZ.shotXg({ shot: { statsbomb_xg: Number.NaN } }), 0);
  assert.equal(SZ.shotXg({ shot: { statsbomb_xg: 0.25 } }), 0.25);

  const summary = SZ.summarizeShotZones(events);
  assert.equal(summary.total, 6);
  assert.equal(summary.zones['six-yard'].shots, 6);
  assert.equal(summary.zones['six-yard'].xg, 0.25);
});

test('summarizeShotZones calculates boxShare correctly', () => {
  // 3 shots in box (2 six-yard, 1 penalty-area) out of 5 total shots = 3/5 = 0.60
  const events = [
    { type: { name: 'Shot' }, location: [116, 40], shot: { statsbomb_xg: 0.5 } },
    { type: { name: 'Shot' }, location: [115, 40], shot: { statsbomb_xg: 0.3 } },
    { type: { name: 'Shot' }, location: [105, 40], shot: { statsbomb_xg: 0.2 } },
    { type: { name: 'Shot' }, location: [90, 40], shot: { statsbomb_xg: 0.1 } },
    { type: { name: 'Shot' }, location: [50, 40], shot: { statsbomb_xg: 0.05 } }
  ];
  const summary = SZ.summarizeShotZones(events);
  assert.equal(summary.boxShare, 0.6);

  // No shots -> boxShare is 0
  assert.equal(SZ.summarizeShotZones([]).boxShare, 0);
});

test('non-shot events are ignored by summarizeShotZones', () => {
  const events = [
    { type: { name: 'Pass' }, location: [116, 40] },
    { type: { name: 'Pressure' }, location: [50, 40] },
    { type: { name: 'Shot' }, location: [116, 40], shot: { statsbomb_xg: 0.3 } }
  ];
  const summary = SZ.summarizeShotZones(events);
  assert.equal(summary.total, 1);
  assert.equal(summary.zones['six-yard'].shots, 1);
});

test('malformed entries and non-array input are handled gracefully', () => {
  for (const input of [undefined, null, {}, 'events', 42]) {
    const summary = SZ.summarizeShotZones(input);
    assert.equal(summary.total, 0);
    assert.equal(summary.boxShare, 0);
    assert.equal(summary.zones['six-yard'].shots, 0);
  }

  const events = [
    null,
    'not an event',
    {},
    { type: null },
    { type: { name: 123 } },
    { type: { name: 'Shot' }, location: 'invalid', shot: { statsbomb_xg: 0.2 } } // unknown zone shot
  ];
  const summary = SZ.summarizeShotZones(events);
  assert.equal(summary.total, 1);
  assert.equal(summary.zones.unknown.shots, 1);
  assert.equal(summary.zones.unknown.xg, 0.2);
});

test('xG totals are rounded to 3 decimals', () => {
  const events = [
    { type: { name: 'Shot' }, location: [116, 40], shot: { statsbomb_xg: 0.1111 } },
    { type: { name: 'Shot' }, location: [116, 40], shot: { statsbomb_xg: 0.2222 } }
  ];
  const summary = SZ.summarizeShotZones(events);
  assert.equal(summary.zones['six-yard'].xg, 0.333);
});

test('exported constants and arrays are correct', () => {
  assert.equal(SZ.PITCH_LENGTH, 120);
  assert.equal(SZ.PITCH_WIDTH, 80);
  assert.deepEqual(SZ.ZONES, ['six-yard', 'penalty-area', 'central-outside', 'wide', 'long-range', 'unknown']);
});
