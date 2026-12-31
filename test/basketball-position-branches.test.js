const assert = require('node:assert/strict');
const test = require('node:test');

const BB = require('../basketball.js');

// positionGroup first tries exact upper-case tokens against POSITION_CODES.
// The word fallback below it only runs when no token matches exactly, so
// these inputs are single tokens that contain a keyword as a substring
// (POINTGUARD is not GUARD) or Hebrew words with no Latin tokens at all.

test('positionGroup word fallback: concatenated English words that miss every code', () => {
  assert.equal(BB.positionGroup('pointguard'), 'G');
  assert.equal(BB.positionGroup('PointGuard'), 'G');
  assert.equal(BB.positionGroup('shootingguard'), 'G');
  assert.equal(BB.positionGroup('smallforward'), 'F');
  assert.equal(BB.positionGroup('powerforward'), 'F');
  assert.equal(BB.positionGroup('centers'), 'C');
  assert.equal(BB.positionGroup('wingman'), 'F');
});

test('positionGroup word fallback: Hebrew words land in G / F / C', () => {
  assert.equal(BB.positionGroup('קלע'), 'G');
  assert.equal(BB.positionGroup('גארד'), 'G');
  assert.equal(BB.positionGroup('פיבוט'), 'C');
  assert.equal(BB.positionGroup('פורוורד'), 'F');
  assert.equal(BB.positionGroup('פאוור'), 'F');
  assert.equal(BB.positionGroup('כנף'), 'F');
});

test('positionGroup word fallback checks G before C before F, not word order', () => {
  // One token containing both keywords: the G word wins.
  assert.equal(BB.positionGroup('centerguard'), 'G');
  // The C word comes first in the string, but the G group is checked first.
  assert.equal(BB.positionGroup('סנטר רכז'), 'G');
});

test('positionGroup unknown and near-miss tokens return OT', () => {
  assert.equal(BB.positionGroup('coach'), 'OT');
  assert.equal(BB.positionGroup('bench'), 'OT');
  assert.equal(BB.positionGroup('PP'), 'OT');
  // A token that merely starts with a code is not the code.
  assert.equal(BB.positionGroup('PGX'), 'OT');
  assert.equal(BB.positionGroup('123'), 'OT');
  assert.equal(BB.positionGroup('---'), 'OT');
  assert.equal(BB.positionGroup('מאמן'), 'OT');
});

test('positionGroup empty, null and non-string inputs return OT', () => {
  assert.equal(BB.positionGroup('   '), 'OT');
  assert.equal(BB.positionGroup(null), 'OT');
  assert.equal(BB.positionGroup(undefined), 'OT');
  assert.equal(BB.positionGroup(0), 'OT');
  assert.equal(BB.positionGroup(false), 'OT');
  assert.equal(BB.positionGroup(123), 'OT');
  assert.equal(BB.positionGroup({}), 'OT');
});

// assignFolds: with fewer than four countable teams the fold is the FNV-1a
// hash of the row id alone. 'A' and 'AB' hash even (train); 'B' and 'AA'
// hash odd (test); the empty id hashes to the odd offset basis (test).

test('assignFolds with fewer than four teams folds by player id hash', () => {
  const folds = BB.assignFolds([
    { id: 'A', team: 'X' },
    { id: 'B', team: 'Y' },
    { id: 'AA', team: 'X' },
    { id: 'AB', team: 'X' }
  ]);
  assert.equal(folds.by, 'player');
  assert.equal(folds.fold({ id: 'A', team: 'X' }), 'train');
  assert.equal(folds.fold({ id: 'B', team: 'Y' }), 'test');
  assert.equal(folds.fold({ id: 'AA', team: 'Y' }), 'test');
  assert.equal(folds.fold({ id: 'AB', team: 'X' }), 'train');
  // The player fold reads only the id: team and repetition change nothing.
  assert.equal(folds.fold({ id: 'A', team: 'Y' }), 'train');
  assert.equal(folds.fold({ id: 'A', team: 'X' }), folds.fold({ id: 'A', team: 'X' }));
});

test('assignFolds boundary: three teams stay a player split, four become a team split', () => {
  const three = BB.assignFolds([
    { id: 'A', team: 'X' },
    { id: 'B', team: 'Y' },
    { id: 'AA', team: 'Z' },
    { id: 'AB', team: 'X' },
    { id: 'BC', team: 'TOT' },
    { id: 'BB', team: '' }
  ]);
  assert.equal(three.by, 'player');
  assert.equal(three.fold({ id: 'BC', team: 'TOT' }), 'train');

  const four = BB.assignFolds([
    { id: 'A', team: 'W' },
    { id: 'B', team: 'X' },
    { id: 'AA', team: 'Y' },
    { id: 'AB', team: 'Z' }
  ]);
  assert.equal(four.by, 'team');
  // Every player of one team lands on the same side.
  assert.equal(four.fold({ id: 'B1', team: 'W' }), four.fold({ id: 'B2', team: 'W' }));
  assert.equal(four.fold({ id: 'C1', team: 'X' }), four.fold({ id: 'C2', team: 'X' }));
  // Alternating the sorted teams puts two teams on each side.
  const sides = ['W', 'X', 'Y', 'Z'].map((team) => four.fold({ id: 'probe', team: team }));
  assert.equal(sides.filter((side) => side === 'train').length, 2);
  assert.equal(sides.filter((side) => side === 'test').length, 2);
  // A team outside the split (combined or empty) falls back to the hash.
  assert.equal(four.fold({ id: 'A', team: 'TOT' }), 'train');
  assert.equal(four.fold({ id: 'B', team: '' }), 'test');
});

test('assignFolds with no countable teams, empty rows and missing ids', () => {
  const none = BB.assignFolds([
    { id: 'A', team: '' },
    { id: 'B', team: 'TOT' },
    { id: 'AA', team: '2TM' }
  ]);
  assert.equal(none.by, 'player');
  assert.equal(none.fold({ id: 'A' }), 'train');
  assert.equal(none.fold({ id: 'B' }), 'test');
  assert.equal(none.fold({}), 'test');
  assert.equal(none.fold({ id: '' }), 'test');
  assert.equal(none.fold({ id: null }), 'test');
  assert.equal(none.fold({ id: 0 }), 'test');

  const empty = BB.assignFolds([]);
  assert.equal(empty.by, 'player');
  assert.equal(empty.fold({ id: 'AB' }), 'train');
});

test('assignFolds rejects a missing rows array', () => {
  assert.throws(() => BB.assignFolds(null), TypeError);
});

// validateMetric: rows whose outcome is missing are excluded from both
// folds and counted in withoutOutcome. A zero outcome is a real value.

function metricRow(id, team, score, outcomes, extra) {
  return {
    id: id,
    name: id,
    team: team,
    score: score,
    components: { defense: score, rebounding: score, playmaking: score, scoring: score },
    outcomes: outcomes || {},
    extra: extra || {}
  };
}

test('validateMetric excludes rows with a missing outcome and counts them', () => {
  const report = BB.validateMetric(
    [
      metricRow('A', 'X', 10, { plusMinus: 100 }),
      metricRow('B', 'X', 20, { plusMinus: 200 }),
      metricRow('AA', 'Y', 30, { plusMinus: null }),
      metricRow('AB', 'Y', 40, {}),
      metricRow('BC', 'X', 50, { plusMinus: 0 }),
      metricRow('BB', 'Y', 60, { plusMinus: 300 })
    ],
    'plusMinus'
  );
  assert.equal(report.withoutOutcome, 2);
  assert.equal(report.splitBy, 'player');
  assert.equal(report.train.n, 2);
  assert.equal(report.test.n, 2);
  assert.equal(report.train.n + report.test.n + report.withoutOutcome, 6);
  assert.match(report.verdict, /מדגם קטן/);
});

test('validateMetric with every outcome missing reports zero train and test rows', () => {
  const report = BB.validateMetric(
    [
      metricRow('A', 'X', 10, { plusMinus: null }),
      metricRow('B', 'Y', 20, {}),
      metricRow('AA', 'X', 30, { plusMinus: undefined })
    ],
    'plusMinus'
  );
  assert.equal(report.withoutOutcome, 3);
  assert.equal(report.train.n, 0);
  assert.equal(report.test.n, 0);
  assert.equal(report.test.rho, null);
  assert.match(report.verdict, /אין מספיק שחקנים לחישוב Spearman במבחן/);
});

test('validateMetric excludes missing extra-column outcomes but keeps zero', () => {
  const report = BB.validateMetric(
    [
      metricRow('A', 'X', 10, {}, { touch: 5 }),
      metricRow('B', 'X', 20, {}, {}),
      metricRow('AA', 'Y', 30, {}, { touch: 0 }),
      metricRow('AB', 'Y', 40, {}, { touch: 'high' })
    ],
    'x:touch'
  );
  assert.equal(report.outcomeLabel, 'touch (מהקובץ)');
  assert.equal(report.withoutOutcome, 2);
  assert.equal(report.train.n + report.test.n, 2);
});

// seasonSplitTest with an extra-column outcome: the outcome also becomes
// its own early-season predictor. Here early touch rises with the player
// index and later touch rises with it too, while early points fall, so
// the touch predictor beats the metric by more than the verdict margin.

function extraGameLog() {
  const lines = [];
  for (let i = 0; i < 20; i += 1) {
    for (let round = 1; round <= 4; round += 1) {
      const early = round === 1;
      lines.push({
        name: 'P' + i,
        team: 'T' + (i % 4),
        round: round,
        minutes: 25,
        points: early ? 30 - i : 10,
        extra: { touch: early ? i + 1 : (i + 1) * 10 }
      });
    }
  }
  return { rounds: [1, 2, 3, 4], lines: lines };
}

test('seasonSplitTest adds the extra outcome as its own early predictor and prefers it', () => {
  const season = BB.seasonSplitTest(extraGameLog(), { outcomeId: 'x:touch', splitRound: 1 }, { iterations: 20 });
  assert.equal(season.outcomeId, 'x:touch');
  assert.equal(season.leaky, false);
  assert.equal(season.splitRound, 1);
  assert.equal(season.earlyRounds, 1);
  assert.equal(season.laterRounds, 3);
  assert.equal(season.n, 20);
  const self = season.predictors.find((p) => p.id === 'x:touch');
  assert.ok(self, 'touch is among the predictors');
  assert.equal(self.sameAsTarget, true);
  assert.equal(self.label, 'touch (מהקובץ) בתחילת העונה');
  assert.equal(self.n, 20);
  assert.ok(self.rho > 0.99, 'self rho=' + self.rho);
  const metric = season.predictors.find((p) => p.id === 'metric');
  assert.ok(metric.rho < 0, 'metric rho=' + metric.rho);
  assert.match(season.verdict, /חוזה טוב יותר/);
  assert.match(season.verdict, /זה אותו מספר שחוזר על עצמו/);
});

test('seasonSplitTest with an unknown outcome adds no self predictor and finds no pairs', () => {
  const season = BB.seasonSplitTest(extraGameLog(), { outcomeId: 'nope', splitRound: 1 }, { iterations: 20 });
  assert.equal(season.splitRound, 1);
  assert.equal(season.outcomeLabel, 'nope');
  assert.equal(season.n, 0);
  assert.deepEqual(
    season.predictors.map((p) => p.id),
    ['metric']
  );
  assert.match(season.verdict, /רק 0 שחקנים/);
});
