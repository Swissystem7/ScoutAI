const assert = require('node:assert/strict');
const test = require('node:test');
const { buildMovePath, movePathToSvgPoints } = require('../src/lib/move-path.js');

test('orders events by time ascending', () => {
  const events = [
    { t: 15, playerId: 'p3', x: 90, y: 50, type: 'shot' },
    { t: 10, playerId: 'p1', x: 50, y: 50, type: 'pass' },
    { t: 12, playerId: 'p2', x: 70, y: 50, type: 'carry' }
  ];

  const path = buildMovePath(events);

  assert.deepEqual(
    path.points.map((p) => p.t),
    [10, 12, 15]
  );
  assert.deepEqual(
    path.points.map((p) => p.playerId),
    ['p1', 'p2', 'p3']
  );
});

test('preserves input order stably when timestamps are equal', () => {
  const events = [
    { t: 20, playerId: 'first', x: 40, y: 40, type: 'pass' },
    { t: 20, playerId: 'second', x: 55, y: 45, type: 'carry' },
    { t: 20, playerId: 'third', x: 80, y: 50, type: 'shot' }
  ];

  const path = buildMovePath(events);

  assert.deepEqual(
    path.points.map((p) => p.playerId),
    ['first', 'second', 'third']
  );
  assert.equal(path.durationSeconds, 0);
});

test('ignores invalid events', () => {
  const events = [
    null,
    undefined,
    'bad',
    42,
    { t: Number.NaN, playerId: 'p1', x: 10, y: 10, type: 'pass' },
    { t: Number.POSITIVE_INFINITY, playerId: 'p1', x: 10, y: 10, type: 'pass' },
    { t: '10', playerId: 'p1', x: 10, y: 10, type: 'pass' },
    { t: 10, playerId: '', x: 10, y: 10, type: 'pass' },
    { t: 10, playerId: null, x: 10, y: 10, type: 'pass' },
    { t: 10, playerId: Number.NaN, x: 10, y: 10, type: 'pass' },
    { t: 10, playerId: 'p1', x: 10, y: 10, type: 'tackle' },
    { t: 10, playerId: 'p1', x: 10, y: 10 },
    { t: 10, playerId: 0, x: 20, y: 30, type: 'pass' },
    { t: 14, playerId: 'p2', x: 23, y: 34, type: 'shot' }
  ];

  const path = buildMovePath(events);

  assert.deepEqual(path.points, [
    { t: 10, playerId: 0, x: 20, y: 30, type: 'pass' },
    { t: 14, playerId: 'p2', x: 23, y: 34, type: 'shot' }
  ]);
  assert.equal(path.segments.length, 1);
});

test('ignores out of range coordinates while keeping 0 and 100 boundaries', () => {
  const events = [
    { t: 1, playerId: 'p1', x: -0.1, y: 50, type: 'pass' },
    { t: 2, playerId: 'p2', x: 100.1, y: 50, type: 'pass' },
    { t: 3, playerId: 'p3', x: 50, y: -1, type: 'carry' },
    { t: 4, playerId: 'p4', x: 50, y: 101, type: 'carry' },
    { t: 5, playerId: 'p5', x: Number.NaN, y: 50, type: 'pass' },
    { t: 6, playerId: 'p6', x: 50, y: Number.POSITIVE_INFINITY, type: 'pass' },
    { t: 7, playerId: 'ok1', x: 0, y: 0, type: 'pass' },
    { t: 8, playerId: 'ok2', x: 100, y: 100, type: 'shot' }
  ];

  const path = buildMovePath(events);

  assert.deepEqual(
    path.points.map((p) => p.playerId),
    ['ok1', 'ok2']
  );
  assert.equal(path.segments[0].distance, 141.42);
});

test('computes segment kinds and Euclidean distances rounded to 2 decimals', () => {
  const events = [
    { t: 1, playerId: 'p1', x: 10, y: 20, type: 'pass' },
    { t: 3, playerId: 'p2', x: 13, y: 24, type: 'carry' },
    { t: 6, playerId: 'p2', x: 14, y: 25, type: 'shot' }
  ];

  const path = buildMovePath(events);

  assert.deepEqual(path.segments, [
    { from: 0, to: 1, kind: 'pass', distance: 5 },
    { from: 1, to: 2, kind: 'carry', distance: 1.41 }
  ]);
});

test('computes totalDistance rounded to 2 decimals', () => {
  const events = [
    { t: 0, playerId: 'p1', x: 0, y: 0, type: 'pass' },
    { t: 2, playerId: 'p2', x: 1, y: 1, type: 'carry' },
    { t: 4, playerId: 'p2', x: 4, y: 5, type: 'pass' },
    { t: 6, playerId: 'p3', x: 10, y: 13, type: 'shot' }
  ];

  const path = buildMovePath(events);

  assert.equal(path.segments[0].distance, 1.41);
  assert.equal(path.segments[1].distance, 5);
  assert.equal(path.segments[2].distance, 10);
  assert.equal(path.totalDistance, 16.41);
});

test('computes durationSeconds as last t minus first t', () => {
  const events = [
    { t: 102.5, playerId: 'p1', x: 30, y: 40, type: 'pass' },
    { t: 105, playerId: 'p2', x: 50, y: 45, type: 'carry' },
    { t: 110, playerId: 'p2', x: 75, y: 50, type: 'shot' }
  ];

  const path = buildMovePath(events);

  assert.equal(path.durationSeconds, 7.5);
});

test('handles single point and empty array inputs', () => {
  const empty = buildMovePath([]);
  assert.deepEqual(empty, {
    points: [],
    segments: [],
    totalDistance: 0,
    durationSeconds: 0
  });

  const single = buildMovePath([{ t: 42, playerId: 'p1', x: 60, y: 50, type: 'shot' }]);
  assert.deepEqual(single, {
    points: [{ t: 42, playerId: 'p1', x: 60, y: 50, type: 'shot' }],
    segments: [],
    totalDistance: 0,
    durationSeconds: 0
  });
});

test('returns empty move path for non-array inputs', () => {
  const expected = { points: [], segments: [], totalDistance: 0, durationSeconds: 0 };
  for (const input of [undefined, null, {}, 'events', 123, true]) {
    assert.deepEqual(buildMovePath(input), expected);
  }
});

test('scales and rounds SVG polyline points to 1 decimal', () => {
  const path = buildMovePath([
    { t: 1, playerId: 'p1', x: 0, y: 50, type: 'pass' },
    { t: 2, playerId: 'p2', x: 33.33, y: 66.66, type: 'carry' },
    { t: 3, playerId: 'p3', x: 100, y: 25, type: 'shot' }
  ]);

  assert.equal(movePathToSvgPoints(path, 105, 68), '0,34 35,45.3 105,17');
  assert.equal(movePathToSvgPoints(path, 200, 100), '0,50 66.7,66.7 200,25');
});

test('returns empty string for empty path or non-positive SVG dimensions', () => {
  const path = buildMovePath([{ t: 1, playerId: 'p1', x: 50, y: 50, type: 'shot' }]);
  const emptyPath = buildMovePath([]);

  assert.equal(movePathToSvgPoints(emptyPath, 100, 68), '');
  assert.equal(movePathToSvgPoints(null, 100, 68), '');
  assert.equal(movePathToSvgPoints({}, 100, 68), '');
  assert.equal(movePathToSvgPoints(path, 0, 68), '');
  assert.equal(movePathToSvgPoints(path, 100, 0), '');
  assert.equal(movePathToSvgPoints(path, -100, 68), '');
  assert.equal(movePathToSvgPoints(path, 100, Number.NaN), '');
  assert.equal(movePathToSvgPoints(path, Number.POSITIVE_INFINITY, 68), '');
});

test('does not mutate input array or event objects', () => {
  const events = Object.freeze([
    Object.freeze({ t: 5, playerId: 'p2', x: 80, y: 60, type: 'shot', extra: 'keep-out' }),
    Object.freeze({ t: 2, playerId: 'p1', x: 40, y: 30, type: 'pass', extra: 'ignored' })
  ]);
  const snapshot = structuredClone(events);

  const path = buildMovePath(events);
  const svg = movePathToSvgPoints(path, 100, 100);

  assert.deepEqual(events, snapshot);
  assert.deepEqual(path.points, [
    { t: 2, playerId: 'p1', x: 40, y: 30, type: 'pass' },
    { t: 5, playerId: 'p2', x: 80, y: 60, type: 'shot' }
  ]);
  assert.equal(svg, '40,30 80,60');
});
