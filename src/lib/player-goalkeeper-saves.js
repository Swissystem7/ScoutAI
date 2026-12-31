'use strict';

/**
 * Pure goalkeeper save counter per player.
 *
 * Input: an array of event objects of the form { player, type }.
 * Counts events where type is 'save' (case-insensitive) and player is a
 * non-empty string. Invalid events are ignored.
 * Returns [{ player, saves }] sorted by saves descending, then player ascending.
 * Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/**
 * Count goalkeeper saves per player.
 * @param {unknown} events
 * @returns {{ player: string, saves: number }[]}
 */
function playerGoalkeeperSaves(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.player !== 'string') continue;
    if (typeof event.type !== 'string') continue;

    const player = event.player.trim();
    if (!player) continue;

    if (event.type.trim().toLowerCase() !== 'save') continue;

    counts.set(player, (counts.get(player) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([player, saves]) => ({ player, saves }))
    .sort((a, b) => b.saves - a.saves || a.player.localeCompare(b.player));
}

module.exports = {
  playerGoalkeeperSaves
};
