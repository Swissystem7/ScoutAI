'use strict';

/**
 * Pure counting of throw-ins per player.
 *
 * Input: an array of event objects, e.g.
 *   { player: 'Alice', type: 'throw-in' }
 *
 * A throw-in is an event with:
 *   - player: non-empty string
 *   - type: string equal to 'throw-in' (case-insensitive)
 *
 * Output: array of { player, throwIns } sorted by throwIns descending,
 * then player ascending. Non-array input returns [].
 * Malformed events are ignored without throwing, and input is not mutated.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isValidPlayer(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isThrowInType(value) {
  return typeof value === 'string' && value.toLowerCase() === 'throw-in';
}

/**
 * Count throw-ins per player.
 * @param {unknown} events
 * @returns {{ player: string, throwIns: number }[]}
 */
function playerThrowInCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (!isValidPlayer(event.player)) continue;
    if (!isThrowInType(event.type)) continue;

    counts.set(event.player, (counts.get(event.player) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([player, throwIns]) => ({ player, throwIns }))
    .sort((a, b) => b.throwIns - a.throwIns || a.player.localeCompare(b.player));
}

module.exports = {
  playerThrowInCounts
};
