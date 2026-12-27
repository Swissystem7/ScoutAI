'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const Trap = require('../trap.js');

test('UMD fallback covers root.ScoutAITrap assignment when module.exports is absent', () => {
  const code = fs.readFileSync(path.join(__dirname, '../trap.js'), 'utf8');
  const sandbox = {};
  const fn = new Function('module', 'require', 'globalThis', code);
  fn(undefined, require, sandbox);
  assert.ok(sandbox.ScoutAITrap);
  assert.equal(typeof sandbox.ScoutAITrap.clamp, 'function');
});

test('inventedOf covers archivedInvented branch (line 214) and default 50 branch (line 215)', () => {
  const atticPlayer = Trap.ATTIC_PLAYERS[0];
  const specEmpty = { values: {} };
  const scoreWithArchive = Trap.playerScore(atticPlayer, specEmpty);
  assert.ok(typeof scoreWithArchive === 'number');

  const customPlayer = { id: 'custom-1', statScore: 60 };
  const scoreDefault50 = Trap.playerScore(customPlayer, specEmpty);
  assert.ok(typeof scoreDefault50 === 'number');
});

test('clamp boundary inputs (null, undefined, non-numeric strings, zero, negative)', () => {
  assert.equal(Trap.clamp(null, 0, 100), 0);
  assert.equal(Trap.clamp(undefined, 0, 100), 0);
  assert.equal(Trap.clamp('abc', 10, 50), 10);
  assert.equal(Trap.clamp('', 5, 20), 5);
  assert.equal(Trap.clamp(0, 0, 100), 0);
  assert.equal(Trap.clamp(-10, 0, 100), 0);
  assert.equal(Trap.clamp(-5, -20, -1), -5);
  assert.equal(Trap.clamp('75.5', 0, 100), 75.5);
});

test('round1 and round2 boundary inputs (null, undefined, non-numeric strings, zero, negative)', () => {
  assert.equal(Trap.round1(null), 0);
  assert.equal(Number.isNaN(Trap.round1(undefined)), true);
  assert.equal(Number.isNaN(Trap.round1('abc')), true);
  assert.equal(Trap.round1(0), 0);
  assert.equal(Trap.round1(-3.14159), -3.1);
  assert.equal(Trap.round1('12.34'), 12.3);

  assert.equal(Trap.round2(null), 0);
  assert.equal(Number.isNaN(Trap.round2(undefined)), true);
  assert.equal(Number.isNaN(Trap.round2('abc')), true);
  assert.equal(Trap.round2(0), 0);
  assert.equal(Trap.round2(-3.14159), -3.14);
  assert.equal(Trap.round2('12.345'), 12.35);
});

test('mean boundary inputs (empty, null, undefined, single-element, non-numeric elements)', () => {
  assert.equal(Trap.mean([]), 0);
  assert.equal(Trap.mean(null), 0);
  assert.equal(Trap.mean(undefined), 0);
  assert.equal(Trap.mean([42]), 42);
  assert.equal(Trap.mean([0]), 0);
  assert.equal(Trap.mean([-10]), -10);
  assert.equal(Trap.mean([10, '20', 30]), 20);
});

test('defaultValues boundary inputs', () => {
  assert.deepEqual(Trap.defaultValues([], 50), {});
  assert.deepEqual(Trap.defaultValues(null, 50), {});
  assert.deepEqual(Trap.defaultValues(undefined, 50), {});
  assert.deepEqual(Trap.defaultValues([{ id: 'p1' }], 0), { p1: 0 });
  assert.deepEqual(Trap.defaultValues([{ id: 'p1' }], -50), { p1: 0 }); // clamped to 0
  assert.deepEqual(Trap.defaultValues([{ id: 'p1' }], '75'), { p1: 75 });
});

test('normalizeInventedSpec boundary inputs', () => {
  const res1 = Trap.normalizeInventedSpec(null, null);
  assert.equal(res1.name, Trap.DEFAULT_INVENTED_NAME);
  assert.equal(res1.weight, 0);

  const res2 = Trap.normalizeInventedSpec({ name: '', weight: -10, values: null }, []);
  assert.equal(res2.name, Trap.DEFAULT_INVENTED_NAME);
  assert.equal(res2.weight, 0);

  const res3 = Trap.normalizeInventedSpec({ name: 'A'.repeat(200), weight: 150, values: { hold: '999' } }, []);
  assert.ok(res3.name.length <= 80);
  assert.equal(res3.weight, 100);
});

test('rankRoster boundary inputs (empty, single-element, null, undefined, non-numeric stats)', () => {
  assert.deepEqual(Trap.rankRoster([]), []);
  assert.deepEqual(Trap.rankRoster(null), []);
  assert.deepEqual(Trap.rankRoster(undefined), []);

  const single = Trap.rankRoster([{ id: 'p1', name: 'One', statScore: 50 }]);
  assert.equal(single.length, 1);
  assert.equal(single[0].rank, 1);

  const badStats = Trap.rankRoster([
    { id: 'p1', name: 'A', statScore: 'invalid' },
    { id: 'p2', name: 'B', statScore: -5 }
  ]);
  assert.equal(badStats.length, 2);
});

test('attachDeltas and rankingSwings boundary inputs', () => {
  assert.deepEqual(Trap.attachDeltas(null), []);
  assert.deepEqual(Trap.attachDeltas([], null), []);
  assert.equal(Trap.rankingSwings(null).length, 0);
  assert.equal(Trap.rankingSwings([]).length, 0);
});

test('deriveRanking, evaluateAtticWalkthrough, evaluateFalsification, autoFitInvented, homepageMetricContext boundary inputs', () => {
  const dr = Trap.deriveRanking(null, null);
  assert.ok(dr.rows.length > 0);

  const aw = Trap.evaluateAtticWalkthrough(null);
  assert.ok(aw.rows.length > 0);

  const ef = Trap.evaluateFalsification(null, null, null);
  assert.equal(ef.total, 6);

  const af = Trap.autoFitInvented(null, 'flash', 50);
  assert.ok(af.values.flash > 0);

  const hm = Trap.homepageMetricContext({ grit: 40, involvement: 30, clutch: 30 });
  assert.equal(hm.tunedAfterSeeingRank, false);
});
