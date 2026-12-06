// Correlation helpers and the overfitting check behind the validation step
// (demo.js) and the basketball lab, which reuses them through Demo.

const assert = require('node:assert/strict');
const test = require('node:test');

const Demo = require('../demo.js');
const BB = require('../basketball.js');

// Five players per fold, score ranks 1..5. Outcome ranks [2, 3, 1, 4, 5]
// give Σd² = 6, ρ = 0.7; [2, 1, 5, 4, 3] give Σd² = 10, ρ = 0.5.
const TRAIN_OUTCOME_RANKS = [2, 3, 1, 4, 5];
const TEST_OUTCOME_RANKS = [2, 1, 5, 4, 3];

test('spearman matches 1 − 6Σd²/(n(n²−1)) on the fold fixtures', () => {
  assert.equal(Demo.spearman([1, 2, 3, 4, 5], TRAIN_OUTCOME_RANKS), 0.7);
  assert.equal(Demo.spearman([1, 2, 3, 4, 5], TEST_OUTCOME_RANKS), 0.5);
});

test('pearson stays exact on values with a large common offset', () => {
  const big = [1e8 + 0.1, 1e8 + 0.2, 1e8 + 0.3, 1e8 + 0.4];
  assert.equal(Demo.pearson(big, [1, 2, 3, 4]), 1);
  assert.equal(Demo.pearson(big, [4, 3, 2, 1]), -1);
});

test('pearson: constant series is 0, mismatched or short input is null', () => {
  assert.equal(Demo.pearson([0.1, 0.1, 0.1], [1, 2, 3]), 0);
  assert.equal(Demo.pearson([1, 2, 3], [7, 7, 7]), 0);
  assert.equal(Demo.pearson([1, 2, 3], [1, 2]), null);
  assert.equal(Demo.pearson([1], [1]), null);
  assert.equal(Demo.pearson(null, [1, 2]), null);
});

test('pearson never leaves [−1, 1]', () => {
  const xs = [0.1, 0.2, 0.30000000000000004, 0.4, 0.5];
  const r = Demo.pearson(xs, xs);
  assert.equal(r, 1);
});

test('spearman drops pairs with a missing side instead of ranking them as 0', () => {
  assert.equal(Demo.spearman([1, 2, null, 4], [1, 2, 3, 4]), 1);
  assert.equal(Demo.spearman([1, 2, 3, 4], [1, undefined, 3, 4]), 1);
  assert.equal(Demo.spearman([1, 2, Number.NaN, 4], [4, 3, 2, 1]), -1);
  assert.equal(Demo.spearman([1, '', 3, 4], [1, 2, 3, 4]), 1);
  assert.equal(Demo.spearman([1, 2, 3], [1, 2, 3]), 1);
});

test('spearman needs two complete pairs and equal lengths', () => {
  assert.equal(Demo.spearman([1, null, 3], [1, 2, null]), null);
  assert.equal(Demo.spearman([1, 2], [1, 2, 3]), null);
  assert.equal(Demo.spearman([], []), null);
  assert.equal(Demo.spearman(undefined, [1]), null);
});

test('spearman reads numeric strings the way CSV cells arrive', () => {
  assert.equal(Demo.spearman(['1', '2', '3'], ['3', '2', '1']), -1);
});

test('rhoGap works in whole hundredths', () => {
  assert.equal(0.7 - 0.5 >= 0.2, false, 'the floating-point trap this guards against');
  assert.equal(Demo.rhoGap(0.7, 0.5), 0.2);
  assert.equal(Demo.rhoGap(0.6, 0.4), 0.2);
  assert.equal(Demo.rhoGap(0.17, 0.12), 0.05);
  assert.equal(Demo.rhoGap(-0.1, 0.25), -0.35);
  assert.equal(Demo.rhoGap(null, 0.5), null);
  assert.equal(Demo.rhoGap(0.5, undefined), null);
  assert.equal(Demo.OVERFIT_DROP, 0.2);
});

function footballFold(teams, outcomeRanks) {
  return teams.map((team, i) => ({
    name: 'Player ' + team,
    team: team,
    minutes: 400,
    components: { grit: (i + 1) * 10, involvement: 0, clutch: 0 },
    counts: { assists: outcomeRanks[i] },
    panim: { score: 0, boost: 0 }
  }));
}

const GRIT_ONLY = { grit: 100, involvement: 0, clutch: 0, minMinutes: 0 };

test('football validation flags a ρ drop of exactly 0.2 as overfitting', () => {
  const rows = footballFold(['Russia', 'Spain', 'France', 'Croatia', 'Uruguay'], TRAIN_OUTCOME_RANKS).concat(
    footballFold(['Brazil', 'Germany', 'England', 'Japan', 'Serbia'], TEST_OUTCOME_RANKS)
  );
  const report = Demo.validateMetric(rows, GRIT_ONLY, { outcomeId: 'assists', splitId: 'groups' });
  assert.equal(report.train.n, 5);
  assert.equal(report.test.n, 5);
  assert.equal(report.train.rho, 0.7);
  assert.equal(report.test.rho, 0.5);
  assert.equal(report.rhoDrop, 0.2);
  assert.match(report.verdict, /התאמת-יתר/);
});

test('football validation stays quiet about overfitting below a 0.2 drop', () => {
  const rows = footballFold(['Russia', 'Spain', 'France', 'Croatia', 'Uruguay'], TEST_OUTCOME_RANKS).concat(
    footballFold(['Brazil', 'Germany', 'England', 'Japan', 'Serbia'], TEST_OUTCOME_RANKS)
  );
  const report = Demo.validateMetric(rows, GRIT_ONLY, { outcomeId: 'assists', splitId: 'groups' });
  assert.equal(report.rhoDrop, 0);
  assert.doesNotMatch(report.verdict, /התאמת-יתר/);
});

function basketballRows(outcomeRanksByFold) {
  // Ten one-player teams; assignFolds alternates teams between the folds.
  const teams = ['T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9'];
  const probe = teams.map((team) => ({ id: 'p|' + team, team: team }));
  const split = BB.assignFolds(probe);
  assert.equal(split.by, 'team');
  const seen = { train: 0, test: 0 };
  return probe.map((row) => {
    const fold = split.fold(row);
    const i = seen[fold];
    seen[fold] += 1;
    const component = (i + 1) * 10;
    return {
      id: row.id,
      name: 'p ' + row.team,
      team: row.team,
      score: component,
      components: { defense: component, rebounding: component, playmaking: component, scoring: component },
      outcomes: { points: outcomeRanksByFold[fold][i] }
    };
  });
}

test('basketball validation flags a ρ drop of exactly 0.2 and reports it', () => {
  const rows = basketballRows({ train: TRAIN_OUTCOME_RANKS, test: TEST_OUTCOME_RANKS });
  const report = BB.validateMetric(rows, 'points');
  assert.equal(report.train.rho, 0.7);
  assert.equal(report.test.rho, 0.5);
  assert.equal(report.rhoDrop, 0.2);
  assert.match(report.verdict, /התאמת-יתר/);
});

test('basketball validation: no overfitting note when the folds agree', () => {
  const rows = basketballRows({ train: TEST_OUTCOME_RANKS, test: TEST_OUTCOME_RANKS });
  const report = BB.validateMetric(rows, 'points');
  assert.equal(report.rhoDrop, 0);
  assert.doesNotMatch(report.verdict, /התאמת-יתר/);
});

test('basketball validation: rhoDrop is null when a fold has no ρ', () => {
  const rows = basketballRows({ train: TRAIN_OUTCOME_RANKS, test: TEST_OUTCOME_RANKS });
  const report = BB.validateMetric(rows.slice(0, 1), 'points');
  assert.equal(report.rhoDrop, null);
});

function seasonResult(metricRho, otherRho) {
  return {
    n: 40,
    firstRound: 1,
    splitRound: 5,
    outcomeLabel: 'נקודות',
    earlyPlayers: 40,
    predictors: [
      { id: 'metric', label: 'המדד שבניתם', rho: metricRho, p: 0.01, noiseBand: 0.3 },
      { id: 'points', label: 'נקודות בתחילת העונה', rho: otherRho, p: 0.01, noiseBand: 0.3, sameAsTarget: true }
    ]
  };
}

test('season verdict: a gap of exactly 0.05 is "about the same", either way', () => {
  // 0.12 + 0.05 is 0.16999999999999998, which used to count 0.17 as a win.
  const otherAhead = BB.seasonVerdict(seasonResult(0.12, 0.17));
  assert.match(otherAhead, /בערך כמו/);
  assert.doesNotMatch(otherAhead, /חוזה טוב יותר/);
  const metricAhead = BB.seasonVerdict(seasonResult(0.17, 0.12));
  assert.match(metricAhead, /בערך כמו/);
  assert.doesNotMatch(metricAhead, /טוב יותר מכל מספר/);
});

test('season verdict: a gap above 0.05 names the winner', () => {
  assert.match(BB.seasonVerdict(seasonResult(0.12, 0.18)), /חוזה טוב יותר/);
  assert.match(BB.seasonVerdict(seasonResult(0.18, 0.12)), /טוב יותר מכל מספר/);
});

test('season verdict: too few paired players cannot decide', () => {
  const result = seasonResult(0.5, 0.1);
  result.n = 10;
  assert.match(BB.seasonVerdict(result), /אי אפשר להכריע/);
});
