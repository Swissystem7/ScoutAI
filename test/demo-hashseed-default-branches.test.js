'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { assignFold, createStore, playerKey, validateMetric } = require('../demo.js');

// hashSeed is not exported. Its only caller is assignFold with splitId
// 'hash', which seeds it with playerKey(player). playerKey never returns
// an empty string: with no usable id it returns name + '|' + team, so an
// empty player hashes '|' and the 'scoutai-demo-001' default-seed branch
// in hashSeed (seed || 'scoutai-demo-001') cannot be reached through the
// exported API. The assertions below pin the real hash-fold result for
// empty players plus the fold for the default-seed string itself, reached
// as an id.

test('playerKey returns the bare separator for empty and nullish players', () => {
  assert.equal(playerKey({}), '|');
  assert.equal(playerKey({ id: '', name: '', team: '' }), '|');
  assert.equal(playerKey({ id: null, name: null, team: null }), '|');
  assert.equal(playerKey({ id: undefined, name: undefined, team: undefined }), '|');
  assert.equal(playerKey(null), '|');
  assert.equal(playerKey(undefined), '|');
  assert.equal(playerKey({ name: 0, team: 0 }), '|');
});

test('playerKey prefers a usable id verbatim and falls through an empty id', () => {
  assert.equal(playerKey({ id: 'x', name: 'A', team: 'France' }), 'x');
  assert.equal(playerKey({ id: 'scoutai-demo-001' }), 'scoutai-demo-001');
  assert.equal(playerKey({ id: 0, name: 'X', team: 'Y' }), '0');
  assert.equal(playerKey({ id: false }), 'false');
  assert.equal(playerKey({ id: 123 }), '123');
  assert.equal(playerKey({ id: ' ', name: 'A', team: 'B' }), ' ');
  assert.equal(playerKey({ id: '', name: 'A', team: '' }), 'A|');
  assert.equal(playerKey({ id: null, name: 'A', team: 'B' }), 'A|B');
  assert.equal(playerKey({ name: 'A', team: 'France' }), 'A|France');
  assert.equal(playerKey({ name: 'A' }), 'A|');
  assert.equal(playerKey({ team: 'France' }), '|France');
  assert.equal(playerKey({ name: '0', team: '0' }), '0|0');
});

test('hash fold for a player with no id name or team hashes the separator key', () => {
  assert.equal(assignFold({}, 'hash'), 'test');
  assert.equal(assignFold({ id: '', name: '', team: '' }, 'hash'), 'test');
  assert.equal(assignFold({ id: null, name: null, team: null }, 'hash'), 'test');
  assert.equal(assignFold({ id: '|' }, 'hash'), 'test');
  assert.equal(assignFold(null, 'hash'), 'test');
  assert.equal(assignFold(undefined, 'hash'), 'test');
  assert.equal(assignFold(42, 'hash'), 'test');
  assert.equal(assignFold('str', 'hash'), 'test');
  assert.equal(assignFold([], 'hash'), 'test');
});

test('hash fold matches the hash parity of the player key', () => {
  assert.equal(assignFold({ id: 'scoutai-demo-001' }, 'hash'), 'test');
  assert.equal(assignFold({ id: 'a' }, 'hash'), 'train');
  assert.equal(assignFold({ id: 'b' }, 'hash'), 'test');
  assert.equal(assignFold({ id: 'aa' }, 'hash'), 'test');
  assert.equal(assignFold({ id: 'aaa' }, 'hash'), 'train');
  assert.equal(assignFold({ id: 'a', name: 'ignored', team: 'ignored' }, 'hash'), 'train');
  assert.equal(assignFold({ id: 0 }, 'hash'), 'test');
  assert.equal(assignFold({ id: false }, 'hash'), 'train');
  assert.equal(assignFold({ id: 123 }, 'hash'), 'test');
  assert.equal(assignFold({ id: ' ' }, 'hash'), 'test');
  assert.equal(assignFold({ id: '', name: 'A', team: '' }, 'hash'), 'train');
  assert.equal(assignFold({ name: 'A', team: 'France' }, 'hash'), 'test');
  assert.equal(assignFold({ team: 'France' }, 'hash'), 'train');
  assert.equal(assignFold({ team: 'Germany' }, 'hash'), 'train');
  assert.equal(assignFold({ name: '0', team: '0' }, 'hash'), 'test');
});

test('only the exact hash split id takes the hash branch', () => {
  assert.equal(assignFold({ team: 'Germany' }, 'groups'), 'test');
  assert.equal(assignFold({ team: 'Germany' }, 'HASH'), 'test');
  assert.equal(assignFold({ team: 'Germany' }, 'hash '), 'test');
  assert.equal(assignFold({ team: 'Germany' }, ''), 'test');
  assert.equal(assignFold({ team: 'Germany' }, null), 'test');
  assert.equal(assignFold({ team: 'Germany' }, undefined), 'test');
  assert.equal(assignFold({ team: 'Germany' }, 'bogus'), 'test');
  assert.equal(assignFold({ team: 'Germany' }), 'test');
});

test('non-hash split leaves unknown teams unassigned', () => {
  assert.equal(assignFold({}, 'groups'), 'unassigned');
  assert.equal(assignFold({ team: 'Nowhere' }, 'groups'), 'unassigned');
  assert.equal(assignFold({ team: 'Nowhere' }, 'bogus'), 'unassigned');
  assert.equal(assignFold({ team: 'Nowhere' }, ''), 'unassigned');
});

test('non-hash split throws a TypeError for a nullish player', () => {
  assert.throws(() => assignFold(null, 'groups'), TypeError);
  assert.throws(() => assignFold(undefined, 'groups'), TypeError);
  assert.throws(() => assignFold(null, 'bogus'), TypeError);
  assert.throws(() => assignFold(null), TypeError);
});

test('validateMetric hash split folds prepared players by their key', () => {
  const spec = { grit: 40, involvement: 30, clutch: 30, minMinutes: 90 };
  const store = createStore({ players: [{ name: 'A', team: 'Germany', totalMinutesProxy: 500 }] });
  const report = validateMetric(store.players, spec, { splitId: 'hash', outcomeId: 'assists' });
  assert.equal(report.splitId, 'hash');
  assert.equal(report.test.n, 1);
  assert.equal(report.train.n, 0);
  assert.equal(report.unassigned, 0);
  const nameless = createStore({ players: [{ totalMinutesProxy: 500, team: 'Germany' }] });
  const emptyReport = validateMetric(nameless.players, spec, { splitId: 'hash', outcomeId: 'assists' });
  assert.equal(emptyReport.splitId, 'hash');
  assert.equal(emptyReport.test.n, 0);
  assert.equal(emptyReport.train.n, 0);
  assert.equal(emptyReport.unassigned, 0);
});
