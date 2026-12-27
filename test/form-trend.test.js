const assert = require('node:assert/strict');
const test = require('node:test');
const { rollingForm, formTrend } = require('../src/lib/form-trend.js');

test('window of 3 and default 5 in rollingForm', () => {
  const ratings = [10, 20, 30, 40];
  assert.deepEqual(rollingForm(ratings, 3), [10, 15, 20, 30]);

  const defaultRatings = [10, 20, 30, 40, 50, 60];
  assert.deepEqual(rollingForm(defaultRatings), [10, 15, 20, 25, 30, 40]);
});

test('growth of the window at the start', () => {
  const ratings = [2, 4, 6];
  assert.deepEqual(rollingForm(ratings, 5), [2, 3, 4]);
});

test('exact delta thresholds 0.3 and -0.3 for formTrend', () => {
  const risingRatings = [5, 5, 5.1, 5.5];
  const rising = formTrend(risingRatings, 2);
  assert.equal(rising.delta, 0.3);
  assert.equal(rising.label, 'rising');

  const fallingRatings = [5, 5, 4.9, 4.5];
  const falling = formTrend(fallingRatings, 2);
  assert.equal(falling.delta, -0.3);
  assert.equal(falling.label, 'falling');
});

test('stable formTrend when delta is between -0.3 and 0.3', () => {
  const stableRatings = [5, 5, 5.0, 5.4];
  const result = formTrend(stableRatings, 2);
  assert.equal(result.delta, 0.2);
  assert.equal(result.label, 'stable');
});

test('insufficient data returns insufficient label and recent computed if possible', () => {
  const few = [6, 7, 8];
  const result = formTrend(few, 5);
  assert.equal(result.label, 'insufficient');
  assert.equal(result.recent, 7);

  const empty = formTrend([], 5);
  assert.deepEqual(empty, { label: 'insufficient' });
});

test('non-finite entries are skipped before computing', () => {
  const ratings = [10, NaN, null, undefined, 'abc', 20, Number.POSITIVE_INFINITY, 30];
  assert.deepEqual(rollingForm(ratings, 2), [10, 15, 25]);
});

test('invalid window fallback to 5', () => {
  const ratings = [10, 20, 30, 40, 50, 60];
  assert.deepEqual(rollingForm(ratings, 0), [10, 15, 20, 25, 30, 40]);
  assert.deepEqual(rollingForm(ratings, -1), [10, 15, 20, 25, 30, 40]);
  assert.deepEqual(rollingForm(ratings, '3'), [10, 15, 20, 25, 30, 40]);
  assert.deepEqual(rollingForm(ratings, 2.5), [10, 15, 20, 25, 30, 40]);
});

test('rounding to 2 decimals', () => {
  const ratings = [1, 2, 4];
  assert.deepEqual(rollingForm(ratings, 3), [1, 1.5, 2.33]);
});

test('non-array input returns empty array or insufficient object', () => {
  assert.deepEqual(rollingForm(null), []);
  assert.deepEqual(rollingForm('hello'), []);
  assert.deepEqual(rollingForm(123), []);

  assert.deepEqual(formTrend(null), { label: 'insufficient' });
  assert.deepEqual(formTrend('hello'), { label: 'insufficient' });
});
