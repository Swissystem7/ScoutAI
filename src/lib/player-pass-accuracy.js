/* eslint-disable strict */
// Player pass accuracy aggregation utility.
// Returns per‑player statistics for pass attempts and completions.

'use strict';

/**
 * Compute pass accuracy per player.
 *
 * @param {unknown} events - Expected to be an array of event objects.
 * @returns {Array<{player:string,attempted:number,completed:number,accuracy:number}>}
 *   Sorted by descending accuracy, then ascending player name.
 *   Returns an empty array for non‑array input.
 */
function playerPassAccuracy(events) {
  if (!Array.isArray(events)) return [];

  const stats = new Map(); // player -> { attempted, completed }

  for (const ev of events) {
    // Basic validation of the event shape.
    if (
      ev == null ||
      typeof ev !== 'object' ||
      typeof ev.player !== 'string' ||
      ev.player === '' ||
      typeof ev.type !== 'string' ||
      typeof ev.completed !== 'boolean'
    ) {
      continue;
    }

    // Only consider pass events (case‑insensitive).
    if (ev.type.toLowerCase() !== 'pass') continue;

    const player = ev.player;
    const entry = stats.get(player) || { attempted: 0, completed: 0 };
    entry.attempted += 1;
    if (ev.completed) entry.completed += 1;
    stats.set(player, entry);
  }

  // Transform map into sorted array with accuracy rounded to 3 decimals.
  const result = Array.from(stats, ([player, { attempted, completed }]) => {
    const raw = attempted === 0 ? 0 : completed / attempted;
    const accuracy = Math.round(raw * 1e3) / 1e3; // three decimal places
    return { player, attempted, completed, accuracy };
  });

  result.sort((a, b) => {
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    return a.player.localeCompare(b.player);
  });

  return result;
}

module.exports = {
  playerPassAccuracy
};
