/**
 * Pure module for computing rolling form and trend of player ratings.
 */

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function parseWindow(window) {
  return typeof window === 'number' && Number.isInteger(window) && window > 0 ? window : 5;
}

function round2(num) {
  return Math.round(num * 100) / 100;
}

function cleanRatings(ratings) {
  if (!Array.isArray(ratings)) return [];
  const cleaned = [];
  for (const r of ratings) {
    if (isFiniteNumber(r)) {
      cleaned.push(r);
    }
  }
  return cleaned;
}

/**
 * Compute rolling form for an array of ratings.
 * @param {unknown} ratings
 * @param {unknown} [window=5]
 * @returns {number[]}
 */
function rollingForm(ratings, window = 5) {
  const valid = cleanRatings(ratings);
  if (valid.length === 0) return [];
  const w = parseWindow(window);
  const result = [];

  for (let i = 0; i < valid.length; i++) {
    const start = Math.max(0, i - w + 1);
    const slice = valid.slice(start, i + 1);
    const sum = slice.reduce((acc, val) => acc + val, 0);
    const mean = sum / slice.length;
    result.push(round2(mean));
  }

  return result;
}

/**
 * Compute form trend comparing recent window with previous window.
 * @param {unknown} ratings
 * @param {unknown} [window=5]
 * @returns {{ recent?: number, previous?: number, delta?: number, label: string }}
 */
function formTrend(ratings, window = 5) {
  const valid = cleanRatings(ratings);
  const w = parseWindow(window);

  if (valid.length === 0) {
    return { label: 'insufficient' };
  }

  const recentSlice = valid.slice(-w);
  const recentSum = recentSlice.reduce((acc, val) => acc + val, 0);
  const recent = round2(recentSum / recentSlice.length);

  if (valid.length < w + 1) {
    return { recent, label: 'insufficient' };
  }

  const prevSlice = valid.slice(-2 * w, -w);
  const prevSum = prevSlice.reduce((acc, val) => acc + val, 0);
  const previous = round2(prevSum / prevSlice.length);

  const delta = round2(recent - previous);

  let label = 'stable';
  if (delta >= 0.3) {
    label = 'rising';
  } else if (delta <= -0.3) {
    label = 'falling';
  }

  return {
    recent,
    previous,
    delta,
    label
  };
}

module.exports = {
  rollingForm,
  formTrend
};
