'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { outcomeValue } = require('../demo.js');

const KNOWN_OUTCOME_IDS = ['assists', 'dribbles', 'duelsWon', 'goals', 'box'];

test('outcomeValue returns the duelsWon count', () => {
  assert.equal(outcomeValue({ counts: { duelsWon: 4 } }, 'duelsWon'), 4);
});

test('outcomeValue returns the dribbles count', () => {
  assert.equal(outcomeValue({ counts: { dribbles: 7 } }, 'dribbles'), 7);
});

test('outcomeValue returns goals plus assists for box', () => {
  assert.equal(outcomeValue({ counts: { goals: 3, assists: 2 } }, 'box'), 5);
  assert.equal(outcomeValue({ counts: { goals: 3 } }, 'box'), 3);
  assert.equal(outcomeValue({ counts: { assists: 2 } }, 'box'), 2);
});

test('outcomeValue returns 0 for a missing count in every known outcome', () => {
  KNOWN_OUTCOME_IDS.forEach((outcomeId) => {
    assert.equal(outcomeValue({ counts: {} }, outcomeId), 0);
  });
});

test('outcomeValue returns 0 for a missing counts object in every known outcome', () => {
  KNOWN_OUTCOME_IDS.forEach((outcomeId) => {
    assert.equal(outcomeValue({}, outcomeId), 0);
  });
});

test('outcomeValue returns 0 for a null player in every known outcome', () => {
  KNOWN_OUTCOME_IDS.forEach((outcomeId) => {
    assert.equal(outcomeValue(null, outcomeId), 0);
  });
});

test('outcomeValue returns 0 for an undefined player in every known outcome', () => {
  KNOWN_OUTCOME_IDS.forEach((outcomeId) => {
    assert.equal(outcomeValue(undefined, outcomeId), 0);
  });
});

test('outcomeValue returns 0 for an unknown outcome id', () => {
  const player = { counts: { goals: 3, assists: 2, dribbles: 7, duelsWon: 4, saves: 9 } };
  assert.equal(outcomeValue(player, 'saves'), 0);
  assert.equal(outcomeValue(player, 'unknownOutcome'), 0);
  assert.equal(outcomeValue(null, 'unknownOutcome'), 0);
});
