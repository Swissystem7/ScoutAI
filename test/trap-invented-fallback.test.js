const assert = require('node:assert/strict');
const test = require('node:test');
const Trap = require('../trap.js');

// With statScore = 0 and no momentumRaw, atticStyleUpside reduces to:
// Math.round(10 * Math.sqrt(invented)), exposing inventedOf() through the exported API.

test('atticStyleUpside uses finite spec.values entry and clamps it to 0..100', () => {
  const player = { id: 'p1', statScore: 0, archivedInvented: 25 };

  assert.equal(Trap.atticStyleUpside(player, { values: { p1: 64 } }), 80);
  assert.equal(Trap.atticStyleUpside(player, { values: { p1: 150 } }), 100);
  assert.equal(Trap.atticStyleUpside(player, { values: { p1: -20 } }), 0);
});

test('atticStyleUpside falls back to player.archivedInvented rounded to one decimal when player entry is missing', () => {
  // 76.56 rounds to 76.6 -> Math.round(10 * Math.sqrt(76.6)) = 88 (unrounded 76.56 would give 87).
  const player = { id: 'p1', statScore: 0, archivedInvented: 76.56 };

  assert.equal(Trap.atticStyleUpside(player, { values: {} }), 88);
  assert.equal(Trap.atticStyleUpside(player, { values: {} }), Trap.atticStyleUpside(player, { values: { p1: 76.6 } }));

  // When spec has no values object at all, inventedOf sees raw = null (Number(null) === 0).
  assert.equal(Trap.atticStyleUpside(player, {}), 0);
});

test('atticStyleUpside falls back to neutral 50 when both spec value and archivedInvented are absent', () => {
  const withoutArchive = { id: 'p1', statScore: 0 };
  const nonNumericArchive = { id: 'p1', statScore: 0, archivedInvented: 'n/a' };
  const expectedNeutral = Trap.atticStyleUpside(withoutArchive, { values: { p1: 50 } });

  assert.equal(expectedNeutral, 71);
  assert.equal(Trap.atticStyleUpside(withoutArchive, { values: {} }), expectedNeutral);
  assert.equal(Trap.atticStyleUpside(nonNumericArchive, { values: {} }), expectedNeutral);
});

test('atticStyleUpside falls through to archivedInvented when spec.values entry is non-numeric', () => {
  const withArchive = { id: 'p1', statScore: 0, archivedInvented: 76.56 };
  const withoutArchive = { id: 'p1', statScore: 0 };

  assert.equal(Trap.atticStyleUpside(withArchive, { values: { p1: 'not-a-number' } }), 88);
  assert.equal(Trap.atticStyleUpside(withArchive, { values: { p1: Number.NaN } }), 88);
  assert.equal(Trap.atticStyleUpside(withArchive, { values: { p1: Number.POSITIVE_INFINITY } }), 88);
  assert.equal(Trap.atticStyleUpside(withoutArchive, { values: { p1: 'not-a-number' } }), 71);
});
