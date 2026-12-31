'use strict';

/**
 * Pure counting of corners taken for each player.
 *
 * Input: an array of event objects, e.g.
 *   { player: 'Alice', type: 'corner' }
 *
 * A corner taken is an event with:
 *   - type === 'corner' (case-insensitive)
 *   - a non-empty string player
 *
 * Output: array of { player, corners } sorted by corners descending, then player ascending.
 * Non-array input returns []. Malformed events are ignored without throwing.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function validPlayer(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isCorner(value) {
  return typeof value === 'string' && value.toLowerCase() === 'corner';
}

/**
 * Count corners taken per player from an array of event objects.
 * @param {unknown} events
 * @returns {{ player: string, corners: number }[]}
 */
function playerCornerCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (!validPlayer(event.player)) continue;
    if (!isCorner(event.type)) continue;

    counts.set(event.player, (counts.get(event.player) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([player, corners]) => ({ player, corners }))
    .sort((a, b) => b.corners - a.corners || a.player.localeCompare(b.player));
}

module.exports = {
  playerCornerCounts
};
