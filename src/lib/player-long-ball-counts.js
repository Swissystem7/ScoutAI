/* eslint-disable strict */
// @ts-nocheck

'use strict';

/**
 * Count long‑ball events per player.
 *
 * @param {unknown} events - Expected to be an array of objects with at least
 *   a non‑empty string `player` property and a string `type` property.
 * @returns {Array<{player: string, longBalls: number}>}
 *   Sorted by `longBalls` descending, then `player` ascending.
 *   Returns an empty array for non‑array input.
 */
function playerLongBallCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // player -> count

  for (const ev of events) {
    if (ev === null || typeof ev !== 'object') continue;
    const { player, type } = ev;
    if (typeof player !== 'string' || player === '' || typeof type !== 'string') continue;
    if (type.toLowerCase() !== 'long-ball') continue;

    const prev = counts.get(player) ?? 0;
    counts.set(player, prev + 1);
  }

  const result = Array.from(counts, ([player, longBalls]) => ({ player, longBalls }));

  result.sort((a, b) => {
    if (b.longBalls !== a.longBalls) return b.longBalls - a.longBalls;
    return a.player.localeCompare(b.player);
  });

  return result;
}

module.exports = {
  playerLongBallCounts
};
