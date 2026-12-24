'use strict';

/**
 * Pure aggregation counting nutmegs for each player.
 *
 * Input: an array of event objects `{ player, type, nutmeg }`.
 *   - Only events with `type` equal to `'dribble'` (case-insensitive)
 *     and `nutmeg === true` are counted.
 *   - `player` must be a non-empty string.
 *   - Non-array input returns `[]`.
 *   - Malformed entries (non-objects, missing/invalid `player` or `type`,
 *     missing `nutmeg`, other types) are ignored.
 *
 * Output: `[{ player, nutmegs }]` sorted by `nutmegs` descending,
 * then `player` ascending.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isValidPlayer(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function comparePlayer(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/**
 * Count nutmegs for each player.
 * @param {unknown} events
 * @returns {Array<{ player: string, nutmegs: number }>}
 */
function playerNutmegCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) {
      continue;
    }
    if (!isValidPlayer(event.player)) {
      continue;
    }
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'dribble') {
      continue;
    }
    if (event.nutmeg !== true) {
      continue;
    }
    counts.set(event.player, (counts.get(event.player) || 0) + 1);
  }

  const result = [];
  for (const [player, nutmegs] of counts.entries()) {
    result.push({ player, nutmegs });
  }

  result.sort((a, b) => {
    if (b.nutmegs !== a.nutmegs) {
      return b.nutmegs - a.nutmegs;
    }
    return comparePlayer(a.player, b.player);
  });

  return result;
}

module.exports = {
  playerNutmegCounts
};
