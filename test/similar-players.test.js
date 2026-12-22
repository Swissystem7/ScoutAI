const assert = require('node:assert/strict');
const test = require('node:test');
const { similarPlayers } = require('../src/lib/similar-players.js');

test('identical profile has distance 0', () => {
  const target = { id: 'p0', xg: 0.5, shots: 4, keyPasses: 2 };
  const players = [
    { id: 'clone', xg: 0.5, shots: 4, keyPasses: 2 },
    { id: 'far', xg: 1.5, shots: 8, keyPasses: 6 }
  ];
  const result = similarPlayers(target, players, ['xg', 'shots', 'keyPasses']);
  assert.deepEqual(result[0], { id: 'clone', distance: 0 });
  assert.equal(result[1].id, 'far');
  assert.equal(result[1].distance, 1.7321);
});

test('orders candidates by ascending min-max normalised Euclidean distance', () => {
  // Ranges across target + candidates: xg [0, 10] (range 10), assists [0, 100] (range 100)
  // Target: xg=0, assists=0
  // c1: xg=1, assists=0   -> norm (0.1, 0)   -> dist 0.1
  // c2: xg=0, assists=50  -> norm (0, 0.5)   -> dist 0.5
  // c3: xg=6, assists=80  -> norm (0.6, 0.8) -> dist 1
  // c4: xg=10, assists=100 -> norm (1, 1)    -> dist sqrt(2) = 1.4142
  const target = { id: 't', xg: 0, assists: 0 };
  const players = [
    { id: 'c4', xg: 10, assists: 100 },
    { id: 'c2', xg: 0, assists: 50 },
    { id: 'c3', xg: 6, assists: 80 },
    { id: 'c1', xg: 1, assists: 0 }
  ];
  const result = similarPlayers(target, players, ['xg', 'assists'], { n: 4 });
  assert.deepEqual(result, [
    { id: 'c1', distance: 0.1 },
    { id: 'c2', distance: 0.5 },
    { id: 'c3', distance: 1 },
    { id: 'c4', distance: 1.4142 }
  ]);
});

test('breaks distance ties by id ascending', () => {
  const target = { id: 'target', xg: 5 };
  const players = [
    { id: 'charlie', xg: 7 },
    { id: 'alpha', xg: 3 },
    { id: 'bravo', xg: 7 }
  ];
  assert.deepEqual(similarPlayers(target, players, ['xg']), [
    { id: 'alpha', distance: 0.5 },
    { id: 'bravo', distance: 0.5 },
    { id: 'charlie', distance: 0.5 }
  ]);

  const numericTarget = { id: 0, xg: 5 };
  const numericPlayers = [
    { id: 10, xg: 7 },
    { id: 2, xg: 3 },
    { id: 1, xg: 7 }
  ];
  assert.deepEqual(similarPlayers(numericTarget, numericPlayers, ['xg']), [
    { id: 1, distance: 0.5 },
    { id: 2, distance: 0.5 },
    { id: 10, distance: 0.5 }
  ]);
});

test('excludes the candidate with the same id as target', () => {
  const target = { id: 'p1', xg: 0.4, shots: 3 };
  const players = [
    { id: 'p1', xg: 0.4, shots: 3 },
    { id: 'p2', xg: 0.5, shots: 4 },
    { id: 'p3', xg: 0.8, shots: 6 }
  ];
  const result = similarPlayers(target, players, ['xg', 'shots']);
  assert.deepEqual(
    result.map((r) => r.id),
    ['p2', 'p3']
  );
});

test('skips candidates with missing or non-numeric fields and returns [] if target is missing a field', () => {
  const target = { id: 't', xg: 1, shots: 2 };
  const players = [
    { id: 'missing', xg: 1 },
    { id: 'nan', xg: Number.NaN, shots: 2 },
    { id: 'inf', xg: Number.POSITIVE_INFINITY, shots: 2 },
    { id: 'str', xg: '1', shots: 2 },
    { id: 'nullVal', xg: null, shots: 2 },
    { id: 'valid', xg: 2, shots: 4 }
  ];
  assert.deepEqual(similarPlayers(target, players, ['xg', 'shots']), [{ id: 'valid', distance: 1.4142 }]);

  assert.deepEqual(similarPlayers({ id: 't', xg: 1 }, players, ['xg', 'shots']), []);
  assert.deepEqual(similarPlayers({ id: 't', xg: '1', shots: 2 }, players, ['xg', 'shots']), []);
});

test('zero-range field contributes 0 without producing NaN', () => {
  const target = { id: 't', xg: 0.5, minutes: 90 };
  const players = [
    { id: 'a', xg: 0.7, minutes: 90 },
    { id: 'b', xg: 1.5, minutes: 90 }
  ];
  // minutes has range 0 -> contributes 0; xg range is 1.0 -> diffs 0.2 and 1.0
  assert.deepEqual(similarPlayers(target, players, ['xg', 'minutes']), [
    { id: 'a', distance: 0.2 },
    { id: 'b', distance: 1 }
  ]);

  // All fields zero-range -> distance 0 for every valid candidate
  const flatTarget = { id: 't', minutes: 90 };
  assert.deepEqual(similarPlayers(flatTarget, players, ['minutes']), [
    { id: 'a', distance: 0 },
    { id: 'b', distance: 0 }
  ]);
});

test('respects opts.n and defaults to top 3', () => {
  const target = { id: 't', score: 0 };
  const players = [
    { id: 'p5', score: 50 },
    { id: 'p1', score: 10 },
    { id: 'p4', score: 40 },
    { id: 'p2', score: 20 },
    { id: 'p3', score: 30 }
  ];
  assert.deepEqual(
    similarPlayers(target, players, ['score']).map((r) => r.id),
    ['p1', 'p2', 'p3']
  );
  assert.deepEqual(
    similarPlayers(target, players, ['score'], { n: 2 }).map((r) => r.id),
    ['p1', 'p2']
  );
  assert.deepEqual(
    similarPlayers(target, players, ['score'], { n: 10 }).map((r) => r.id),
    ['p1', 'p2', 'p3', 'p4', 'p5']
  );
  assert.deepEqual(similarPlayers(target, players, ['score'], { n: 0 }), []);
  assert.deepEqual(similarPlayers(target, players, ['score'], { n: -2 }), []);
});

test('returns [] on invalid inputs (empty fields, invalid target, non-array players)', () => {
  const target = { id: 't', xg: 1 };
  const players = [{ id: 'a', xg: 2 }];

  assert.deepEqual(similarPlayers(target, players, []), []);
  assert.deepEqual(similarPlayers(target, players, null), []);
  assert.deepEqual(similarPlayers(target, players, 'xg'), []);

  assert.deepEqual(similarPlayers(null, players, ['xg']), []);
  assert.deepEqual(similarPlayers(undefined, players, ['xg']), []);
  assert.deepEqual(similarPlayers('target', players, ['xg']), []);
  assert.deepEqual(similarPlayers([], players, ['xg']), []);

  assert.deepEqual(similarPlayers(target, null, ['xg']), []);
  assert.deepEqual(similarPlayers(target, {}, ['xg']), []);
  assert.deepEqual(similarPlayers(target, 'players', ['xg']), []);

  // Non-object entries in players array are safely skipped
  assert.deepEqual(similarPlayers(target, [null, undefined, 42, 'x', { id: 'a', xg: 2 }], ['xg']), [
    { id: 'a', distance: 1 }
  ]);
});

test('does not mutate target, players, fields, or opts', () => {
  const target = { id: 't', xg: 0.4, shots: 3 };
  const players = [
    { id: 'p2', xg: 0.9, shots: 7 },
    { id: 'p1', xg: 0.5, shots: 4 }
  ];
  const fields = ['xg', 'shots'];
  const opts = { n: 1 };

  const targetSnap = structuredClone(target);
  const playersSnap = structuredClone(players);
  const fieldsSnap = structuredClone(fields);
  const optsSnap = structuredClone(opts);

  const result = similarPlayers(target, players, fields, opts);
  assert.equal(result.length, 1);
  assert.deepEqual(target, targetSnap);
  assert.deepEqual(players, playersSnap);
  assert.deepEqual(fields, fieldsSnap);
  assert.deepEqual(opts, optsSnap);
});
