const assert = require('node:assert/strict');
const test = require('node:test');

const BB = require('../basketball.js');

function player(name, team, extra) {
  return Object.assign({ name: name, team: team, minutes: 300, points: 100 }, extra || {});
}

test('duplicate prepared ids get #2/#3 suffixes; distinct teams do not', () => {
  const store = BB.createBasketballStore({
    players: [player('A', 'X'), player('A', 'X'), player('A', 'X'), player('A', 'Y'), player('B', undefined)]
  });
  assert.deepEqual(
    store.players.map((p) => p.id),
    ['A|X', 'A|X#2', 'A|X#3', 'A|Y', 'B|']
  );
});

test('a suffixed id that collides with a literal team keeps suffixing', () => {
  const store = BB.createBasketballStore({ players: [player('A', 'X'), player('A', 'X'), player('A', 'X#2')] });
  assert.deepEqual(
    store.players.map((p) => p.id),
    ['A|X', 'A|X#2', 'A|X#2#2']
  );
});

test('empty and null stores are empty, and derive reports no outcome-driven checks', () => {
  for (const parsed of [null, undefined, {}, { players: null }, { players: [] }]) {
    const store = BB.createBasketballStore(parsed);
    assert.deepEqual(store.players, []);
    assert.deepEqual(store.outcomes, []);
    assert.deepEqual(store.lines, []);
    assert.equal(store.gameLog, null);
    assert.deepEqual(
      store.features.map((f) => f.id),
      ['panim']
    );
  }
  const d = BB.createBasketballStore(null).derive();
  assert.deepEqual(d.rows, []);
  assert.equal(d.outcome, null);
  assert.equal(d.validation, null);
  assert.equal(d.feature, null);
  assert.equal(d.panim, null);
  assert.equal(d.season, null);
  assert.match(d.thresholdNote, /אף שחקן לא עובר סף 250 דקות/);
});

test('extra lines with no numeric value on any player are dropped from the store', () => {
  const bare = BB.createBasketballStore({ players: [player('A', 'X')], lines: ['Ghost'] });
  assert.deepEqual(bare.lines, []);
  assert.deepEqual(
    bare.features.map((f) => f.id),
    ['panim']
  );
  const withExtra = BB.createBasketballStore({
    players: [player('A', 'X', { extra: { Touches: 5 } }), player('B', 'X')],
    lines: ['Touches', 'Ghost']
  });
  assert.deepEqual(withExtra.lines, ['Touches']);
  assert.deepEqual(
    withExtra.features.map((f) => f.id),
    ['x:Touches', 'panim']
  );
  assert.ok(withExtra.outcomes.some((o) => o.id === 'x:Touches' && o.extra === true));
});

function scoredRow(i, outcomes, extra) {
  return {
    id: 'p' + i,
    name: 'p' + i,
    team: 'X',
    score: i,
    components: { defense: i, rebounding: 0, playmaking: 0, scoring: 0 },
    outcomes: outcomes,
    extra: extra || {}
  };
}

test('validateMetric counts rows without an outcome value in withoutOutcome', () => {
  const rows = [10, 20, null, 40, null, 60].map((v, i) => scoredRow(i, { plusMinus: v }));
  const v = BB.validateMetric(rows, 'plusMinus');
  assert.equal(v.outcomeId, 'plusMinus');
  assert.equal(v.outcomeLabel, '+/- ל-40 דקות');
  assert.equal(v.leaky, false);
  assert.equal(v.splitBy, 'player');
  assert.equal(v.withoutOutcome, 2);
  assert.equal(v.train.n + v.test.n, 4);
});

test('validateMetric on empty, all-missing and null-outcome inputs reports zero usable rows', () => {
  const empty = BB.validateMetric([], 'plusMinus');
  assert.equal(empty.withoutOutcome, 0);
  assert.equal(empty.train.n, 0);
  assert.equal(empty.test.n, 0);
  assert.equal(empty.test.rho, null);

  const missing = BB.validateMetric(
    [0, 1, 2].map((i) => scoredRow(i, { plusMinus: null })),
    'plusMinus'
  );
  assert.equal(missing.withoutOutcome, 3);
  assert.equal(missing.train.n + missing.test.n, 0);

  const nullOutcome = BB.validateMetric(
    [0, 1].map((i) => scoredRow(i, { plusMinus: 5 })),
    null
  );
  assert.equal(nullOutcome.withoutOutcome, 2);
  assert.equal(nullOutcome.outcomeLabel, null);
  assert.equal(nullOutcome.leaky, false);
});

test('validateMetric reads an extra-column outcome from row.extra and counts the rest missing', () => {
  const rows = [scoredRow(0, {}, { Late: 3 }), scoredRow(1, {}, {}), scoredRow(2, {}, { Late: 9 })];
  const v = BB.validateMetric(rows, 'x:Late');
  assert.equal(v.outcomeLabel, 'Late (מהקובץ)');
  assert.equal(v.withoutOutcome, 1);
  assert.equal(v.train.n + v.test.n, 2);
  assert.throws(() => BB.validateMetric(null, 'plusMinus'), TypeError);
});

test('derive().validation.withoutOutcome counts a player missing the outcome field', () => {
  const store = BB.createBasketballStore({
    players: [player('A', 'X', { plusMinus: 10 }), player('B', 'X'), player('C', 'X', { plusMinus: -5 })]
  });
  const d = store.derive({ outcomeId: 'plusMinus' });
  assert.equal(d.rows.length, 3);
  assert.equal(d.validation.withoutOutcome, 1);
});

test('featureTest with missing feature or outcome meta sets result.error and no train/test', () => {
  const badFeature = BB.featureTest([], 'bogus', 'plusMinus');
  assert.equal(badFeature.error, 'אין שורה או יעד לבדיקה.');
  assert.equal(badFeature.featureLabel, 'bogus');
  assert.equal(badFeature.outcomeLabel, '+/- ל-40 דקות');
  assert.equal(badFeature.train, undefined);

  const badOutcome = BB.featureTest([], 'panim', 'bogus');
  assert.equal(badOutcome.error, 'אין שורה או יעד לבדיקה.');
  assert.equal(badOutcome.featureLabel, 'PanimGuide (נגזר מהשם)');
  assert.equal(badOutcome.outcomeLabel, 'bogus');

  const nullIds = BB.featureTest(null, null, null);
  assert.equal(nullIds.error, 'אין שורה או יעד לבדיקה.');
  assert.equal(nullIds.featureLabel, 'null');
  assert.equal(nullIds.outcomeLabel, 'null');
  assert.equal(nullIds.iterations, 1000);
});

test('featureTest refuses a column tested against itself', () => {
  const r = BB.featureTest([], 'x:A', 'x:A');
  assert.equal(r.error, 'השורה והיעד הם אותה עמודה — בחרו יעד אחר.');
});

test('featureTest excludes rows with a null feature or outcome value', () => {
  const rows = [
    scoredRow(0, { plusMinus: 1 }, {}),
    scoredRow(1, { plusMinus: 2 }, {}),
    scoredRow(2, { plusMinus: 3 }, {}),
    scoredRow(3, { plusMinus: 4 }, {}),
    scoredRow(4, { plusMinus: null }, {})
  ];
  rows[0].panimScore = 10;
  rows[1].panimScore = 20;
  rows[2].panimScore = 30;
  rows[3].panimScore = null;
  rows[4].panimScore = 99;
  const r = BB.featureTest(rows, 'panim', 'plusMinus', { iterations: 5 });
  assert.equal(r.error, undefined);
  assert.equal(r.excluded, 2);
  assert.equal(r.train.n + r.test.n, 3);
  assert.equal(r.test.p, null);
  assert.equal(r.noiseBand, null);
});

test('featureTest with per40 excludes an extra-column row that has no minutes', () => {
  const rows = [
    scoredRow(0, { plusMinus: 1 }, { Touches: 40 }),
    scoredRow(1, { plusMinus: 2 }, { Touches: 80 }),
    scoredRow(2, { plusMinus: 3 }, { Touches: 120 }),
    scoredRow(3, { plusMinus: 4 }, { Touches: 160 })
  ];
  rows.forEach((row) => {
    row.minutes = 800;
  });
  rows[3].minutes = 0;
  const r = BB.featureTest(rows, 'x:Touches', 'plusMinus', { iterations: 5, per40: true });
  assert.equal(r.per40, true);
  assert.equal(r.excluded, 1);
  assert.equal(r.train.n + r.test.n, 3);
});

test('outcomeValue and featureValue return null at their boundaries, and keep a real 0', () => {
  assert.equal(BB.outcomeValue(null, 'plusMinus'), null);
  assert.equal(BB.outcomeValue({ outcomes: {} }, 'plusMinus'), null);
  assert.equal(BB.outcomeValue({ outcomes: { plusMinus: 0 } }, 'plusMinus'), 0);
  assert.equal(BB.outcomeValue({ extra: { Late: 7 } }, 'x:Late'), 7);
  assert.equal(BB.outcomeValue({ extra: {} }, 'x:Late'), null);
  assert.equal(BB.featureValue(null, 'panim'), null);
  assert.equal(BB.featureValue({ panimScore: null }, 'panim'), null);
  assert.equal(BB.featureValue({ extra: { T: 10 }, minutes: 0 }, 'x:T', true), null);
  assert.equal(BB.featureValue({ extra: { T: 10 }, minutes: 0 }, 'x:T', false), 10);
  assert.equal(BB.featureValue({ extra: { T: 10 }, minutes: 40 }, 'x:T', true), 10);
});

function gameLines(players, rounds, lineFor) {
  const lines = [];
  for (let round = 1; round <= rounds; round += 1) {
    players.forEach((name, i) => lines.push(Object.assign({ name: name, team: 'X', round: round }, lineFor(i, round))));
  }
  return { rounds: Array.from({ length: rounds }, (unused, i) => i + 1), lines: lines };
}

test('seasonSplitTest with fewer than two rounds returns only the error shape', () => {
  for (const log of [null, undefined, {}, { rounds: [], lines: [] }, { rounds: [5], lines: [] }]) {
    const r = BB.seasonSplitTest(log, { outcomeId: 'points' });
    assert.equal(r.error, 'בקובץ יש מחזור אחד בלבד — אין תחילת עונה והמשך להשוות.');
    assert.equal(r.splitRound, null);
    assert.deepEqual(r.predictors, []);
    assert.deepEqual(r.top, []);
  }
});

test('seasonSplitTest with too few paired players says the sample cannot decide', () => {
  const log = gameLines(['A', 'B', 'C'], 2, (i) => ({ minutes: 30, points: (i + 1) * 5 }));
  const r = BB.seasonSplitTest(log, { outcomeId: 'points' }, { iterations: 5 });
  assert.equal(r.error, undefined);
  assert.equal(r.splitRound, 1);
  assert.equal(r.n, 3);
  assert.equal(r.predictors[0].id, 'metric');
  assert.match(r.verdict, /רק 3 שחקנים שיחקו מספיק גם בתחילת העונה וגם בהמשך — אי אפשר להכריע/);
});

test('seasonSplitTest adds the extra-column outcome as its own early predictor', () => {
  const names = ['A', 'B', 'C', 'D'];
  const log = gameLines(names, 4, (i, round) => ({
    minutes: 30,
    points: 10,
    extra: { Late: round === 1 ? i + 1 : (i + 1) * 3 }
  }));
  const r = BB.seasonSplitTest(log, { outcomeId: 'x:Late' }, { iterations: 5 });
  assert.equal(r.outcomeId, 'x:Late');
  assert.equal(r.outcomeLabel, 'Late (מהקובץ)');
  assert.equal(r.n, 4);
  const self = r.predictors.find((p) => p.id === 'x:Late');
  assert.ok(self, 'expected an x:Late predictor');
  assert.equal(self.sameAsTarget, true);
  assert.equal(self.n, 4);
});

test('seasonSplitTest verdict says when a single early number beats the metric', () => {
  const names = Array.from({ length: 18 }, (unused, i) => 'P' + i);
  const log = gameLines(names, 4, (i, round) => ({
    minutes: 30,
    points: (i + 1) * 0.5,
    steals: round === 1 ? (17 - i) * (17 - i) * 0.005 : 0
  }));
  const r = BB.seasonSplitTest(log, { outcomeId: 'points' }, { iterations: 10, seed: 7 });
  assert.equal(r.error, undefined);
  assert.equal(r.n, 18);
  const metric = r.predictors.find((p) => p.id === 'metric');
  const points = r.predictors.find((p) => p.id === 'points');
  assert.ok(points.rho > metric.rho + 0.05, 'points rho=' + points.rho + ' metric rho=' + metric.rho);
  assert.match(r.verdict, /חוזה טוב יותר/);
  assert.match(r.verdict, /אותו מספר שחוזר על עצמו/);
});

test('seasonSplitTest with a blank outcome id pairs nobody and labels the outcome empty', () => {
  const log = gameLines(['A', 'B'], 2, () => ({ minutes: 30, points: 10 }));
  const r = BB.seasonSplitTest(log, {}, { iterations: 5 });
  assert.equal(r.outcomeId, '');
  assert.equal(r.outcomeLabel, '');
  assert.equal(r.n, 0);
});

test('defaultSplitRound boundaries: empty, single, two, four and eight rounds', () => {
  assert.equal(BB.defaultSplitRound(null), null);
  assert.equal(BB.defaultSplitRound([]), null);
  assert.equal(BB.defaultSplitRound([7]), null);
  assert.equal(BB.defaultSplitRound([1, 2]), 1);
  assert.equal(BB.defaultSplitRound([10, 20, 30]), 10);
  assert.equal(BB.defaultSplitRound([1, 2, 3, 4]), 1);
  assert.equal(BB.defaultSplitRound([1, 2, 3, 4, 5, 6, 7, 8]), 2);
});

test('aggregateGameLines sums counts and extra columns, keeps the latest team, and rejects null', () => {
  assert.deepEqual(BB.aggregateGameLines([]), []);
  const out = BB.aggregateGameLines([
    { name: 'A', team: 'X', round: 1, minutes: 20, points: 5, extra: { T: 2 } },
    { name: 'A', team: 'Y', round: 2, minutes: 10, points: 3, extra: { T: 1 } }
  ]);
  assert.equal(out.length, 1);
  assert.equal(out[0].team, 'Y');
  assert.equal(out[0].minutes, 30);
  assert.equal(out[0].points, 8);
  assert.equal(out[0].games, 2);
  assert.equal(out[0].extra.T, 3);
  assert.throws(() => BB.aggregateGameLines(null), TypeError);
});

test('assignFolds falls back to players for empty input and rejects null rows', () => {
  assert.equal(BB.assignFolds([]).by, 'player');
  assert.throws(() => BB.assignFolds(null), TypeError);
});
