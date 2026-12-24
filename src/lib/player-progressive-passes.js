'use strict';

/**
 * Pure counting of progressive passes per player.
 *
 * Input: an array of event objects, e.g.
 *   { player: 'Alice', type: 'pass', progressive: true }
 *
 * Counts only events whose type is 'pass' (case-insensitive) and whose
 * progressive flag is exactly true, grouped by player (a non-empty string).
 * Invalid events are ignored. Non-array input returns [].
 *
 * Output: [{ player, progressivePasses }] sorted by progressivePasses
 * descending, then player ascending.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/**
 * Count progressive passes per player.
 * @param {unknown} events
 * @returns {Array<{ player: string, progressivePasses: number }>}
 */
function playerProgressivePasses(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.player !== 'string' || event.player.trim().length === 0) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;
    if (event.progressive !== true) continue;

    counts.set(event.player, (counts.get(event.player) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([player, progressivePasses]) => ({ player, progressivePasses }))
    .sort((a, b) => b.progressivePasses - a.progressivePasses || a.player.localeCompare(b.player));
}

module.exports = {
  playerProgressivePasses
};
