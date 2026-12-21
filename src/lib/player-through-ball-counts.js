'use strict';

/**
 * Pure aggregation of through balls played and completed per player.
 *
 * Input: an array of event objects of the form { player, type, completed }.
 *   - player must be a non-empty string
 *   - type must be the string "through-ball" (case-insensitive)
 *   - completed must be a boolean
 *
 * Output: [{ player, played, completed, completionRate }] sorted by
 * played descending, then player ascending.
 * completionRate = completed / played rounded to 3 decimals.
 * Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function roundTo3(value) {
  return Math.round(value * 1000) / 1000;
}

/**
 * Count through balls played and completed per player.
 * @param {unknown} events
 * @returns {Array<{ player: string, played: number, completed: number, completionRate: number }>}
 */
function playerThroughBallCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const byPlayer = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.player !== 'string' || event.player.trim().length === 0) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'through-ball') continue;
    if (typeof event.completed !== 'boolean') continue;

    let entry = byPlayer.get(event.player);
    if (!entry) {
      entry = { player: event.player, played: 0, completed: 0 };
      byPlayer.set(event.player, entry);
    }

    entry.played += 1;
    if (event.completed) {
      entry.completed += 1;
    }
  }

  return [...byPlayer.values()]
    .map((entry) => ({
      player: entry.player,
      played: entry.played,
      completed: entry.completed,
      completionRate: roundTo3(entry.completed / entry.played)
    }))
    .sort((a, b) => {
      if (b.played !== a.played) {
        return b.played - a.played;
      }
      return a.player.localeCompare(b.player);
    });
}

module.exports = {
  playerThroughBallCounts
};
