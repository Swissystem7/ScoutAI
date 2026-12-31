/**
 * Pure player-similarity search by min-max normalised Euclidean distance.
 *
 * Given a target player, a list of candidate players, and a list of numeric
 * metric field names, normalises each field to [0, 1] across target plus all
 * valid candidates (fields with zero range contribute 0), computes the
 * Euclidean distance to each candidate (excluding the candidate with the same
 * id as target), and returns the closest matches.
 */

const DEFAULT_LIMIT = 3;

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function hasAllFields(player, fields) {
  for (const field of fields) {
    if (!isFiniteNumber(player[field])) return false;
  }
  return true;
}

function resolveLimit(opts) {
  if (!isObject(opts) || opts.n === undefined) return DEFAULT_LIMIT;
  if (typeof opts.n !== 'number' || Number.isNaN(opts.n)) return DEFAULT_LIMIT;
  if (opts.n <= 0) return 0;
  return Math.floor(opts.n);
}

function compareIds(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

function round4(value) {
  return Math.round(value * 1e4) / 1e4;
}

/**
 * Find the most similar players to `target` by Euclidean distance over
 * min-max normalised `fields`.
 *
 * @param {object} target
 * @param {object[]} players
 * @param {string[]} fields
 * @param {{ n?: number }} [opts]
 * @returns {Array<{ id: string | number, distance: number }>}
 */
function similarPlayers(target, players, fields, opts) {
  if (!isObject(target) || !Array.isArray(players) || !Array.isArray(fields) || fields.length === 0) {
    return [];
  }
  if (!fields.every((f) => typeof f === 'string' && f.length > 0)) {
    return [];
  }
  if (!hasAllFields(target, fields)) {
    return [];
  }

  const limit = resolveLimit(opts);
  if (limit === 0) return [];

  const hasTargetId = target.id !== undefined && target.id !== null;
  const candidates = [];
  for (const player of players) {
    if (!isObject(player)) continue;
    if (player === target) continue;
    if (hasTargetId && player.id === target.id) continue;
    if (!hasAllFields(player, fields)) continue;
    candidates.push(player);
  }

  if (candidates.length === 0) return [];

  const ranges = new Map();
  for (const field of fields) {
    let min = target[field];
    let max = target[field];
    for (const candidate of candidates) {
      const value = candidate[field];
      if (value < min) min = value;
      if (value > max) max = value;
    }
    ranges.set(field, max - min);
  }

  const scored = candidates.map((candidate) => {
    let sumSq = 0;
    for (const field of fields) {
      const range = ranges.get(field);
      if (range === 0) continue;
      const diff = (candidate[field] - target[field]) / range;
      sumSq += diff * diff;
    }
    return {
      id: candidate.id,
      distance: round4(Math.sqrt(sumSq))
    };
  });

  scored.sort((a, b) => a.distance - b.distance || compareIds(a.id, b.id));
  return scored.slice(0, limit);
}

module.exports = {
  similarPlayers
};
