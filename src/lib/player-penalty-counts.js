'use strict';

/**
 * Pure counting of penalties taken and scored per player.
 *
 * Input: an array of event objects of the form { player, type, scored }.
 *   - player must be a non-empty string
 *   - type must be the string 'penalty' (case-insensitive)
 *   - scored must be a boolean
 * Invalid events are ignored. Non-array input returns [].
 *
 * Output: [{ player, taken, scored }] sorted by scored descending,
 * then player ascending.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Count penalties taken and scored per player.
 * @param {unknown} events
 * @returns {{ player: string, taken: number, scored: number }[]}
 */
function playerPenaltyCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'penalty') continue;
    if (!isNonEmptyString(event.player)) continue;
    if (typeof event.scored !== 'boolean') continue;

    const player = event.player;
    let entry = counts.get(player);
    if (!entry) {
      entry = { player, taken: 0, scored: 0 };
      counts.set(player, entry);
    }

    entry.taken += 1;
    if (event.scored) entry.scored += 1;
  }

  return [...counts.values()].sort((a, b) => b.scored - a.scored || a.player.localeCompare(b.player));
}

module.exports = {
  playerPenaltyCounts
};
