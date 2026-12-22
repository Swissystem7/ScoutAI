'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const Trap = require('../trap.js');

test('UMD module object without exports falls back to the global assignment', () => {
  const code = fs.readFileSync(path.join(__dirname, '../trap.js'), 'utf8');
  const sandbox = {};
  const fn = new Function('module', 'require', 'globalThis', code);
  fn({}, require, sandbox);
  assert.ok(sandbox.ScoutAITrap);
  assert.equal(typeof sandbox.ScoutAITrap.clamp, 'function');
  assert.equal(sandbox.ScoutAITrap.clamp('42', 0, 100), 42);
  assert.equal(sandbox.ScoutAITrap.mean([10, 20]), 15);
});

test('clamp treats equal and fractional bounds as hard limits', () => {
  assert.equal(Trap.clamp(50, 10, 10), 10);
  assert.equal(Trap.clamp(5, 10, 10), 10);
  assert.equal(Trap.clamp(15, 10, 10), 10);
  assert.equal(Trap.clamp(NaN, 7, 7), 7);
  assert.equal(Trap.clamp(0.4, 0.5, 1.5), 0.5);
  assert.equal(Trap.clamp(0.5, 0.5, 1.5), 0.5);
  assert.equal(Trap.clamp(1.5, 0.5, 1.5), 1.5);
  assert.equal(Trap.clamp(2, 0.5, 1.5), 1.5);
  assert.equal(Trap.clamp(-1, -20, -1), -1);
  assert.equal(Trap.clamp('1e2', 0, 100), 100);
  assert.equal(Trap.clamp(' -12.5 ', -20, 0), -12.5);
});

test('mean coerces booleans and numeric strings and drops non-finite singles', () => {
  assert.equal(Trap.mean([true, false]), 0.5);
  assert.equal(Trap.mean([' 8 ', '4']), 6);
  assert.equal(Trap.mean(['0x10', 0]), 8);
  assert.equal(Trap.mean([{}, 10]), 10);
  assert.equal(Trap.mean([Infinity]), 0);
  assert.equal(Trap.mean([undefined]), 0);
  assert.equal(Trap.mean([-5, 5]), 0);
  assert.equal(Trap.mean([2, 4, 9]), 5);
});

test('defaultValues treats an empty-string fill as zero instead of the null default', () => {
  assert.deepEqual(Trap.defaultValues([{ id: 'a' }], ''), { a: 0 });
  assert.deepEqual(Trap.defaultValues([{ id: 'a' }], ' 25 '), { a: 25 });
});

test('normalizeInventedSpec accepts a non-object spec and array values', () => {
  const fromString = Trap.normalizeInventedSpec('spec', [{ id: 'a' }]);
  assert.equal(fromString.name, Trap.DEFAULT_INVENTED_NAME);
  assert.equal(fromString.weight, 0);
  assert.equal(fromString.mode, 'linear');
  assert.deepEqual(fromString.values, { a: 50 });
  const arrayValues = { weight: 10, values: [10, 20] };
  const fromArray = Trap.normalizeInventedSpec(arrayValues, [{ id: 'a' }]);
  assert.equal(fromArray.weight, 10);
  assert.equal(fromArray.values.a, 50);
  const exactName = Trap.normalizeInventedSpec({ name: 'x'.repeat(80) }, [{ id: 'a' }]);
  assert.equal(exactName.name, 'x'.repeat(80));
  assert.equal(exactName.name.length, 80);
});

test('archivedAtticSpec uses a custom name and defaults name and weight for null', () => {
  const custom = Trap.archivedAtticSpec({ name: 'שם מותאם שלי', weight: 80 });
  assert.equal(custom.name, 'שם מותאם שלי');
  assert.equal(custom.weight, 80);
  assert.equal(custom.mode, 'linear');
  assert.equal(custom.values.kante, Trap.ATTIC_PLAYERS[0].archivedInvented);
  assert.equal(custom.values.flashy, Trap.ATTIC_PLAYERS[2].archivedInvented);
  const fromNull = Trap.archivedAtticSpec(null);
  assert.match(fromNull.name, /בארכיון/);
  assert.equal(fromNull.weight, 80);
  assert.equal(fromNull.mode, 'linear');
});

test('archivedHandFedScore handles zero, numeric-string and non-object features', () => {
  assert.equal(Trap.archivedHandFedScore({ a: 0 }), 0);
  assert.equal(Trap.archivedHandFedScore({ a: '0.25', b: '0.75' }), 50);
  assert.equal(Trap.archivedHandFedScore(42), 0);
});

test('deriveRanking with a null spec ranks the sandbox roster by statScore only', () => {
  const view = Trap.deriveRanking(Trap.SANDBOX_PLAYERS, null);
  assert.deepEqual(
    view.rows.map((row) => row.id),
    ['flash', 'box', 'am', 'fb', 'cb', 'dm', 'hold', 'st2']
  );
  assert.equal(view.rows[0].score, 86);
  assert.equal(view.rows[0].invented, 50);
  assert.equal(view.leader.id, 'flash');
  assert.equal(view.baselineLeader.id, 'flash');
  assert.deepEqual(view.swings, []);
  assert.equal(view.spec.name, Trap.DEFAULT_INVENTED_NAME);
  assert.equal(view.spec.weight, 0);
  assert.equal(view.spec.mode, 'linear');
  assert.ok(Object.values(view.spec.values).every((value) => value === 50));
});

test('deriveRanking with empty players and a null spec returns sandbox-sized spec values', () => {
  const empty = Trap.deriveRanking([], null);
  assert.deepEqual(empty.rows, []);
  assert.deepEqual(empty.baseline, []);
  assert.deepEqual(empty.swings, []);
  assert.equal(empty.leader, null);
  assert.equal(empty.baselineLeader, null);
  assert.equal(Object.keys(empty.spec.values).length, 8);
  assert.ok(Object.values(empty.spec.values).every((value) => value === 50));
});

test('rankRoster fills missing player fields with empty strings and invented 50', () => {
  const rows = Trap.rankRoster([{ id: 'x', statScore: 10 }], { weight: 0 });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].team, '');
  assert.equal(rows[0].position, '');
  assert.equal(rows[0].role, '');
  assert.equal(rows[0].note, '');
  assert.equal(rows[0].name, undefined);
  assert.equal(rows[0].invented, 50);
  assert.equal(rows[0].score, 10);
  assert.equal(rows[0].rank, 1);
});

test('rankRoster keeps input order for nameless ties and leaves frozen players untouched', () => {
  const tied = Trap.rankRoster(
    [
      { id: 'b', statScore: 60 },
      { id: 'a', statScore: 60 }
    ],
    { weight: 0 }
  );
  assert.deepEqual(
    tied.map((row) => row.id),
    ['b', 'a']
  );
  assert.deepEqual(
    tied.map((row) => row.rank),
    [1, 2]
  );
  const frozenPlayer = Object.freeze({ id: 'f', name: 'Eff', statScore: 5 });
  const frozenRows = Trap.rankRoster(Object.freeze([frozenPlayer]), { weight: 0 });
  assert.equal(frozenRows[0].rank, 1);
  assert.equal(Object.prototype.hasOwnProperty.call(frozenPlayer, 'rank'), false);
});

test('deriveRanking fills missing per-player values with 50 at a partial weight', () => {
  const partialSpec = { weight: 25, values: { flash: 100 } };
  const view = Trap.deriveRanking(Trap.SANDBOX_PLAYERS, partialSpec);
  assert.equal(view.spec.name, Trap.DEFAULT_INVENTED_NAME);
  assert.equal(view.rows.find((row) => row.id === 'flash').score, 89.5);
  assert.equal(view.rows.find((row) => row.id === 'hold').score, 45.5);
  assert.equal(view.leader.id, 'flash');
  assert.equal(view.leader.score, 89.5);
});

test('playerScore uses the normalized default 50 when the spec has no values key', () => {
  assert.equal(Trap.playerScore({ id: 'a', statScore: 72 }, { weight: 50 }), 61);
});

test('linearScore and attic upside expose missing and out-of-range stat boundaries', () => {
  assert.ok(Number.isNaN(Trap.linearScore({ id: 'a' }, { weight: 0, values: { a: 100 } })));
  assert.ok(Number.isNaN(Trap.atticStyleUpside({ id: 'p', statScore: 150 }, { values: { p: 100 } })));
  const negSpec = { values: { p: 100 } };
  const negPlayer = { id: 'p', statScore: -100, momentumRaw: 100 };
  assert.equal(Trap.atticStyleUpside(negPlayer, negSpec), 141);
});

test('attachDeltas computes exact deltas without mutating the current rows', () => {
  const current = [
    { id: 'a', rank: 3, score: 50 },
    { id: 'b', rank: 1, score: 80 }
  ];
  const baseline = [
    { id: 'a', rank: 1, score: 70 },
    { id: 'b', rank: 2, score: 60 }
  ];
  const result = Trap.attachDeltas(current, baseline);
  assert.equal(result[0].deltaRank, -2);
  assert.equal(result[0].deltaScore, -20);
  assert.equal(result[0].baselineRank, 1);
  assert.equal(result[0].baselineScore, 70);
  assert.equal(result[1].deltaRank, 1);
  assert.equal(result[1].deltaScore, 20);
  assert.equal(result[1].baselineRank, 2);
  assert.equal(result[1].baselineScore, 60);
  assert.equal(current[0].deltaRank, undefined);
  assert.notEqual(result[0], current[0]);
});

test('attachDeltas lets the last duplicate baseline win and matches missing ids', () => {
  const currentRow = [{ id: 'a', rank: 1, score: 10 }];
  const baselineRows = [
    { id: 'a', rank: 5, score: 1 },
    { id: 'a', rank: 9, score: 2 }
  ];
  const duplicate = Trap.attachDeltas(currentRow, baselineRows);
  assert.equal(duplicate[0].deltaRank, 8);
  assert.equal(duplicate[0].deltaScore, 8);
  assert.equal(duplicate[0].baselineRank, 9);
  assert.equal(duplicate[0].baselineScore, 2);
  const missingId = Trap.attachDeltas([{ rank: 2, score: 10 }], [{ rank: 5, score: 30 }]);
  assert.equal(missingId[0].deltaRank, 3);
  assert.equal(missingId[0].deltaScore, -20);
  assert.equal(missingId[0].baselineScore, 30);
});

test('rankingSwings drops missing and NaN deltas and leaves input order untouched', () => {
  assert.deepEqual(Trap.rankingSwings([{ id: 'x' }]), []);
  const mixed = Trap.rankingSwings([
    { id: 'n', deltaRank: NaN },
    { id: 'y', deltaRank: 3 }
  ]);
  assert.deepEqual(
    mixed.map((row) => row.id),
    ['y']
  );
  const input = [
    { id: 'a', deltaRank: 1 },
    { id: 'b', deltaRank: -5 },
    { id: 'c', deltaRank: 2 }
  ];
  const swings = Trap.rankingSwings(input);
  assert.deepEqual(
    swings.map((row) => row.id),
    ['b', 'c', 'a']
  );
  assert.deepEqual(
    input.map((row) => row.id),
    ['a', 'b', 'c']
  );
});

test('atticConclusionHolds matches uppercase control names and needs every grinder above', () => {
  const uppercase = [
    { name: 'CONTROL UNIT', score: 10 },
    { role: 'grinder', score: 20 },
    { role: 'grinder', score: 30 }
  ];
  assert.equal(Trap.atticConclusionHolds(uppercase), true);
  const controlMiddle = [
    { role: 'grinder', name: 'Kante', score: 5 },
    { role: 'control', score: 10 },
    { role: 'grinder', score: 20 }
  ];
  assert.equal(Trap.atticConclusionHolds(controlMiddle), false);
  const missingScore = [{ role: 'control', score: 10 }, { role: 'grinder', score: 20 }, { role: 'grinder' }];
  assert.equal(Trap.atticConclusionHolds(missingScore), false);
});

test('evaluateAtticWalkthrough with a null spec keeps the control first and not circular', () => {
  const view = Trap.evaluateAtticWalkthrough(null);
  assert.deepEqual(
    view.rows.map((row) => row.id),
    ['flashy', 'kante', 'vardy']
  );
  assert.deepEqual(
    view.rows.map((row) => row.score),
    [84, 42, 38]
  );
  assert.equal(view.holds, false);
  assert.equal(view.usedArchive, false);
  assert.equal(view.formulaDriven, false);
  assert.equal(view.circular, false);
  assert.equal(view.spec.weight, 0);
  assert.equal(view.spec.name, Trap.DEFAULT_INVENTED_NAME);
  assert.deepEqual(view.swings, []);
  assert.match(view.proofLine, /נכשל/);
});

test('walkthrough circular flag follows the weight alone when archive values are unused', () => {
  const rigged = { kante: 100, vardy: 100, flashy: 0 };
  const atFifty = Trap.evaluateAtticWalkthrough({ weight: 50, values: rigged });
  assert.equal(atFifty.holds, true);
  assert.equal(atFifty.usedArchive, false);
  assert.equal(atFifty.formulaDriven, false);
  assert.equal(atFifty.circular, true);
  assert.equal(atFifty.rows.find((row) => row.id === 'kante').score, 71);
  assert.match(atFifty.proofLine, /עבר/);
  const belowFifty = Trap.evaluateAtticWalkthrough({ weight: 40, values: rigged });
  assert.equal(belowFifty.holds, true);
  assert.equal(belowFifty.usedArchive, false);
  assert.equal(belowFifty.formulaDriven, false);
  assert.equal(belowFifty.circular, false);
  assert.match(belowFifty.proofLine, /עבר/);
  const aboveSpec = { weight: 80, values: { kante: 90, vardy: 90, flashy: 0 } };
  const above = Trap.evaluateAtticWalkthrough(aboveSpec);
  assert.equal(above.holds, true);
  assert.equal(above.circular, true);
  assert.equal(above.rows.find((row) => row.id === 'kante').score, 80.4);
  assert.equal(above.rows.find((row) => row.id === 'flashy').score, 16.8);
});

test('inferBuilderContext differentiates against a custom meta roster only', () => {
  const players = [{ id: 'customA' }, { id: 'customB' }];
  const customSpec = { name: 'בדיקה', weight: 50, values: { customA: 90, customB: 50 } };
  const meta = { players: players };
  const custom = Trap.inferBuilderContext(customSpec, meta);
  assert.equal(custom.featureName, 'בדיקה');
  assert.equal(custom.weight, 50);
  assert.equal(custom.differentiated, true);
  assert.equal(custom.tunedAfterSeeingRank, true);
  assert.equal(custom.autoFitted, false);
  const neutralSpec = { weight: 50, values: { customA: 50, customB: 50 } };
  const neutral = Trap.inferBuilderContext(neutralSpec, meta);
  assert.equal(neutral.differentiated, false);
  assert.equal(neutral.tunedAfterSeeingRank, false);
  const emptyRoster = Trap.inferBuilderContext({ weight: 50, values: { hold: 95 } }, { players: [] });
  assert.equal(emptyRoster.differentiated, false);
  assert.equal(emptyRoster.tunedAfterSeeingRank, false);
  const nullPlayers = Trap.inferBuilderContext({ weight: 0, values: { hold: 90 } }, { players: null });
  assert.equal(nullPlayers.differentiated, true);
  assert.equal(nullPlayers.tunedAfterSeeingRank, false);
});

test('inferBuilderContext honours explicit false meta flags and auto-fit alone', () => {
  const explicitMeta = { sameSample: false, hasHoldout: true, hasNextSeason: true, valuesHandTyped: false };
  const explicit = Trap.inferBuilderContext({ weight: 0 }, explicitMeta);
  assert.equal(explicit.sameSample, false);
  assert.equal(explicit.hasHoldout, true);
  assert.equal(explicit.hasNextSeason, true);
  assert.equal(explicit.valuesHandTyped, false);
  assert.equal(explicit.tunedAfterSeeingRank, false);
  const fitted = Trap.inferBuilderContext({ weight: 0, values: {} }, { autoFitted: true });
  assert.equal(fitted.tunedAfterSeeingRank, true);
  assert.equal(fitted.autoFitted, true);
  assert.equal(fitted.differentiated, false);
});

test('inferFalsificationAnswers maps explicit context flags to yes no and unknown', () => {
  const fittedContext = {
    autoFitted: true,
    tunedAfterSeeingRank: false,
    hasHoldout: true,
    hasNextSeason: true,
    valuesHandTyped: false
  };
  const fitted = Trap.inferFalsificationAnswers(fittedContext);
  assert.deepEqual(fitted, {
    outOfSample: 'yes',
    preregistered: 'no',
    nextSeason: 'yes',
    featureTiming: 'no',
    independentMeasure: 'yes',
    controlUntouched: 'no'
  });
  const plainContext = {
    autoFitted: false,
    tunedAfterSeeingRank: false,
    hasHoldout: false,
    hasNextSeason: false,
    valuesHandTyped: true
  };
  const plain = Trap.inferFalsificationAnswers(plainContext);
  assert.deepEqual(plain, {
    outOfSample: 'no',
    preregistered: 'unknown',
    nextSeason: 'no',
    featureTiming: 'unknown',
    independentMeasure: 'no',
    controlUntouched: 'unknown'
  });
  assert.deepEqual(Trap.inferFalsificationAnswers(), plain);
});

test('evaluateFalsification ignores non-object answers and unknown answer keys', () => {
  const fromString = Trap.evaluateFalsification('yes', { weight: 0 }, null);
  assert.equal(fromString.total, 6);
  assert.equal(fromString.passed, 0);
  assert.equal(fromString.failed, 6);
  assert.equal(fromString.items.find((item) => item.id === 'outOfSample').answer, 'no');
  assert.equal(fromString.items.find((item) => item.id === 'preregistered').answer, 'unknown');
  assert.match(fromString.summary, /6 מתוך 6/);
  const fromNumber = Trap.evaluateFalsification(42, { weight: 0 }, {});
  assert.equal(fromNumber.passed, 0);
  assert.equal(fromNumber.failed, 6);
  const bogus = Trap.evaluateFalsification({ bogus: 'yes' }, { weight: 0 }, {});
  assert.equal(bogus.total, 6);
  assert.equal(bogus.passed, 0);
  const emptyAnswer = Trap.evaluateFalsification({ outOfSample: '' }, { weight: 0 }, {});
  assert.equal(emptyAnswer.items.find((item) => item.id === 'outOfSample').answer, 'no');
  assert.equal(emptyAnswer.items.find((item) => item.id === 'outOfSample').pass, false);
});

test('evaluateFalsification infers passes and details from meta flags alone', () => {
  const meta = { hasHoldout: true, hasNextSeason: true, valuesHandTyped: false };
  const inferred = Trap.evaluateFalsification({}, { weight: 0 }, meta);
  assert.equal(inferred.passed, 3);
  assert.equal(inferred.failed, 3);
  const byId = Object.fromEntries(inferred.items.map((item) => [item.id, item]));
  assert.equal(byId.preregistered.inferred, 'unknown');
  assert.equal(byId.controlUntouched.answer, 'unknown');
  assert.equal(byId.independentMeasure.pass, true);
  assert.match(byId.outOfSample.detail, /נפרד/);
  assert.match(byId.preregistered.detail, /פרוטוקול/);
  const fitted = Trap.evaluateFalsification({}, { weight: 0 }, { autoFitted: true });
  assert.equal(fitted.context.tunedAfterSeeingRank, true);
  assert.equal(fitted.context.autoFitted, true);
  assert.equal(fitted.passed, 0);
  const fittedById = Object.fromEntries(fitted.items.map((item) => [item.id, item]));
  assert.equal(fittedById.controlUntouched.inferred, 'no');
  assert.equal(fittedById.preregistered.inferred, 'no');
  assert.match(fittedById.controlUntouched.detail, /אוטומטית/);
});

test('homepageMetricContext reports lab defaults and fractional tunings', () => {
  const defaults = Trap.homepageMetricContext({ grit: 40, involvement: 30, clutch: 30 });
  assert.equal(defaults.tunedAfterSeeingRank, false);
  assert.equal(defaults.weight, 0);
  assert.equal(defaults.differentiated, false);
  assert.equal(defaults.sameSample, true);
  assert.equal(defaults.hasHoldout, false);
  assert.equal(defaults.hasNextSeason, false);
  assert.equal(defaults.valuesHandTyped, true);
  assert.match(defaults.featureName, /^Grit\/Involvement\/Clutch /);
  const stringDefaults = Trap.homepageMetricContext({ grit: '40.0', involvement: '30', clutch: '30' });
  assert.equal(stringDefaults.tunedAfterSeeingRank, false);
  const fractional = Trap.homepageMetricContext({ grit: 40, involvement: 30, clutch: 30.5 });
  assert.equal(fractional.tunedAfterSeeingRank, true);
});

test('autoFitInvented with an empty roster falls back to sandbox default values', () => {
  const empty = Trap.autoFitInvented([], 'x', 50);
  assert.equal(empty.weight, 50);
  assert.match(empty.name, /כוונן/);
  assert.equal(Object.keys(empty.values).length, 8);
  assert.ok(Object.values(empty.values).every((value) => value === 50));
  assert.equal(Trap.autoFitInvented(Trap.SANDBOX_PLAYERS, 'hold', null).weight, 70);
  assert.equal(Trap.autoFitInvented(Trap.SANDBOX_PLAYERS, 'hold', '').weight, 0);
});

test('formatInventedFormula shows the rounded fractional weight and ignores attic name', () => {
  const formula = Trap.formatInventedFormula({ name: 'בדיקה', weight: 33.36 });
  assert.match(formula, /33\.4\/100/);
  assert.match(formula, /בדיקה/);
  const atticSpec = { mode: 'atticUpside', name: 'שם אחר', weight: 99 };
  const attic = Trap.formatInventedFormula(atticSpec);
  assert.match(attic, /שחזור רעיוני/);
  assert.doesNotMatch(attic, /99\/100/);
});

test('ranking helpers throw a TypeError for null player entries', () => {
  assert.throws(() => Trap.rankRoster([null]), TypeError);
  assert.throws(() => Trap.deriveRanking([null]), TypeError);
  assert.throws(() => Trap.defaultValues([null], 50), TypeError);
  assert.throws(() => Trap.normalizeInventedSpec({}, [null]), TypeError);
  assert.throws(() => Trap.autoFitInvented([null], 'x', 50), TypeError);
  assert.throws(() => Trap.playerScore(null, { weight: 0 }), TypeError);
});

test('delta and conclusion helpers throw a TypeError for null rows', () => {
  assert.throws(() => Trap.attachDeltas([null], []), TypeError);
  assert.throws(() => Trap.attachDeltas([], [null]), TypeError);
  assert.throws(() => Trap.rankingSwings([null]), TypeError);
  assert.throws(() => Trap.atticConclusionHolds([null]), TypeError);
});

test('mean and roster helpers throw a TypeError for non-array inputs', () => {
  assert.throws(() => Trap.mean(42), TypeError);
  assert.throws(() => Trap.mean('12'), TypeError);
  assert.throws(() => Trap.rankRoster('abc'), TypeError);
  assert.throws(() => Trap.inferBuilderContext({}, { players: [null] }), TypeError);
});
