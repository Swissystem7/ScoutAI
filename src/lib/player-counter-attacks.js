'use strict';

/**
 * Pure counter-attack event counter per player.
 *
 * Input: an array of event objects of the form { player, playPattern }.
 * Player may be a non-empty string or a finite number, normalised with
 * String(player).trim(). Counts events whose playPattern is 'counter'
 * (case-insensitive). Returns [{ player, counterAttacks }] sorted by
 * counterAttacks descending, then player ascending. Non-array input
 * returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function normalisePlayer(value) {
  if (typeof value === 'string') {
    const player = value.trim();
    return player ? player : null;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value).trim();
  }
  return null;
}

function isCounterAttack(value) {
  return typeof value === 'string' && value.toLowerCase() === 'counter';
}

/**
 * Count counter-attack events per player.
 * @param {unknown} events
 * @returns {{ player: string, counterAttacks: number }[]}
 */
function playerCounterAttacks(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (!isCounterAttack(event.playPattern)) continue;

    const player = normalisePlayer(event.player);
    if (player === null) continue;

    counts.set(player, (counts.get(player) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([player, counterAttacks]) => ({ player, counterAttacks }))
    .sort((a, b) => b.counterAttacks - a.counterAttacks || a.player.localeCompare(b.player));
}

module.exports = {
  playerCounterAttacks
};
