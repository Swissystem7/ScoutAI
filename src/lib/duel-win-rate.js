/**
 * Pure computation of per-player duel win rates from match event data.
 *
 * Input: an array of event objects of shape { player, type, won }
 *   - type === 'duel' marks a duel event
 *   - won must be a boolean
 *   - player must be a non-empty string
 *
 * Output: an array of { player, duels, won, winRate } objects
 *   - winRate = Math.round((won / duels) * 1000) / 1000
 *   - filtered to players with duels >= minDuels (positive integer, default 1)
 *   - sorted by winRate desc, duels desc, player asc
 *
 * Malformed input handling (never throws):
 *   - non-array events input -> returns []
 *   - non-object events, non-'duel' events, non-boolean won, or missing/empty player -> ignored
 *   - missing/invalid opts.minDuels -> defaults to 1
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function resolveMinDuels(opts) {
  if (!isObject(opts)) return 1;
  const { minDuels } = opts;
  return Number.isInteger(minDuels) && minDuels >= 1 ? minDuels : 1;
}

function roundTo3(value) {
  return Math.round(value * 1000) / 1000;
}

/**
 * Compute per-player duel win rates from an array of events.
 * @param {unknown} events
 * @param {{ minDuels?: number }} [opts]
 * @returns {Array<{ player: string, duels: number, won: number, winRate: number }>}
 */
function duelWinRate(events, opts) {
  if (!Array.isArray(events)) return [];

  const minDuels = resolveMinDuels(opts);
  const byPlayer = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'duel') continue;
    if (typeof event.won !== 'boolean') continue;
    if (typeof event.player !== 'string' || event.player.trim().length === 0) continue;

    let entry = byPlayer.get(event.player);
    if (!entry) {
      entry = { player: event.player, duels: 0, won: 0 };
      byPlayer.set(event.player, entry);
    }
    entry.duels += 1;
    if (event.won) entry.won += 1;
  }

  const results = [];
  for (const entry of byPlayer.values()) {
    if (entry.duels < minDuels) continue;
    results.push({
      player: entry.player,
      duels: entry.duels,
      won: entry.won,
      winRate: roundTo3(entry.won / entry.duels)
    });
  }

  results.sort((a, b) => b.winRate - a.winRate || b.duels - a.duels || a.player.localeCompare(b.player));

  return results;
}

module.exports = {
  duelWinRate
};
