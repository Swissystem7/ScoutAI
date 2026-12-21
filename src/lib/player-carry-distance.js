'use strict';

/**
 * Pure summing of carry distance per player.
 *
 * Input: an array of event objects of the form { player, type, distance }.
 * Only events with a non-empty string player, a string type equal to
 * "carry" (case-insensitive) and a finite distance >= 0 are counted.
 * Returns [{ player, carries, distance }] with distance rounded to
 * 1 decimal, sorted by distance descending, then player ascending.
 * Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/**
 * Sum carry distance per player.
 * @param {unknown} events
 * @returns {{ player: string, carries: number, distance: number }[]}
 */
function playerCarryDistance(events) {
  if (!Array.isArray(events)) return [];

  const totals = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.player !== 'string') continue;

    const player = event.player.trim();
    if (!player) continue;
    if (typeof event.type !== 'string') continue;
    if (event.type.toLowerCase() !== 'carry') continue;
    if (typeof event.distance !== 'number' || !Number.isFinite(event.distance) || event.distance < 0) continue;

    if (!totals.has(player)) totals.set(player, { player, carries: 0, distance: 0 });
    const record = totals.get(player);
    record.carries += 1;
    record.distance += event.distance;
  }

  return [...totals.values()]
    .map((record) => ({
      player: record.player,
      carries: record.carries,
      distance: Math.round(record.distance * 10) / 10
    }))
    .sort((a, b) => b.distance - a.distance || a.player.localeCompare(b.player));
}

module.exports = {
  playerCarryDistance
};
