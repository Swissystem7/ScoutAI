/* eslint-disable strict */
// Player dribbled‑past counting utility

/* eslint-disable no-var */
/* eslint-disable prefer-const */

// The repository uses CommonJS modules, so we export via module.exports.
// The implementation is pure, deterministic and does not mutate its input.

/** 
 * Count how many times each player was dribbled past.
 * 
 * @param {unknown} events - Expected to be an array of objects with at least
 *   a non‑empty string `player` property and a string `type` property.
 * @returns {Array<{player:string, dribbledPast:number}>} Sorted by
 *   dribbledPast descending, then player name ascending.
 */
function playerDribbledPastCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const ev of events) {
    if (ev === null || typeof ev !== 'object') continue;
    const { player, type } = ev;
    if (typeof player !== 'string' || player === '') continue;
    if (typeof type !== 'string') continue;
    if (type.toLowerCase() !== 'dribbled-past') continue;

    const prev = counts.get(player) || 0;
    counts.set(player, prev + 1);
  }

  const result = Array.from(counts.entries()).map(([player, dribbledPast]) => ({
    player,
    dribbledPast
  }));

  result.sort((a, b) => {
    if (b.dribbledPast !== a.dribbledPast) return b.dribbledPast - a.dribbledPast;
    return a.player.localeCompare(b.player);
  });

  return result;
}

module.exports = {
  playerDribbledPastCounts
};
