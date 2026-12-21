'use strict';

/**
 * Count aerial duels won and lost for each player.
 *
 * Input: an array of event objects { player, type, won } where:
 *   - player is a non-empty string
 *   - type is a string (only 'aerial-duel', case-insensitive, is counted)
 *   - won is a boolean
 *
 * Invalid events and non-matching types are ignored. Non-array input returns [].
 * Returns [{ player, won, lost }] sorted by won descending, then player ascending.
 */

function isValidEvent(event) {
  return (
    event !== null &&
    typeof event === 'object' &&
    typeof event.player === 'string' &&
    event.player.trim().length > 0 &&
    typeof event.type === 'string' &&
    typeof event.won === 'boolean'
  );
}

/**
 * Aggregate aerial duels won and lost per player.
 * @param {unknown} events
 * @returns {Array<{ player: string, won: number, lost: number }>}
 */
function playerAerialDuels(events) {
  if (!Array.isArray(events)) return [];

  const totals = new Map();

  for (const event of events) {
    if (!isValidEvent(event)) continue;
    if (event.type.toLowerCase() !== 'aerial-duel') continue;

    let entry = totals.get(event.player);
    if (!entry) {
      entry = { player: event.player, won: 0, lost: 0 };
      totals.set(event.player, entry);
    }

    if (event.won) {
      entry.won += 1;
    } else {
      entry.lost += 1;
    }
  }

  return [...totals.values()].sort((a, b) => b.won - a.won || a.player.localeCompare(b.player));
}

module.exports = {
  playerAerialDuels
};
