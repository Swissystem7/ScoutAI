'use strict';

/**
 * Pure counting of key passes per player.
 *
 * Input: an array of event objects of the form { player, type, keyPass }.
 * Counts events whose type is "pass" (case-insensitive) and whose
 * keyPass is true, per player. Events with a missing or empty player,
 * a non-string type, or a non-boolean keyPass are ignored.
 * Returns [{ player, keyPasses }] sorted by keyPasses descending,
 * then player ascending. Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/**
 * Count key passes per player.
 * @param {unknown} events
 * @returns {{ player: string, keyPasses: number }[]}
 */
function playerKeyPasses(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.player !== 'string' || event.player.trim().length === 0) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;
    if (typeof event.keyPass !== 'boolean' || event.keyPass !== true) continue;

    counts.set(event.player, (counts.get(event.player) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([player, keyPasses]) => ({ player, keyPasses }))
    .sort((a, b) => b.keyPasses - a.keyPasses || a.player.localeCompare(b.player));
}

module.exports = {
  playerKeyPasses
};
