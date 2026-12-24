/**
 * Compute aerial duel statistics per player.
 *
 * Input: an array of event objects, each possibly containing:
 *   { playerId: number|string, type: string, aerialWon: boolean }
 *
 * Only events with `type` equal to `'Duel'` or `'Clearance'` and a **boolean**
 * `aerialWon` are considered aerial duels. `aerialWon === true` counts as a win.
 *
 * Output: an array of objects:
 *   { playerId, duels, won, winRate }
 * where `winRate` is `won / duels` rounded to three decimal places.
 * The array is sorted by `won` descending, then `playerId` ascending.
 *
 * The function is pure – it never mutates its input.
 */

function aerialDuels(events) {
  if (!Array.isArray(events)) return [];

  const stats = new Map(); // playerId -> { duels, won }

  for (const ev of events) {
    if (ev == null || typeof ev !== 'object') continue;
    const { playerId, type, aerialWon } = ev;
    if (playerId == null) continue;
    if (type !== 'Duel' && type !== 'Clearance') continue;
    if (typeof aerialWon !== 'boolean') continue;

    if (!stats.has(playerId)) stats.set(playerId, { duels: 0, won: 0 });
    const rec = stats.get(playerId);
    rec.duels += 1;
    if (aerialWon) rec.won += 1;
  }

  const result = [];
  for (const [playerId, { duels, won }] of stats) {
    const winRate = duels === 0 ? 0 : Math.round((won / duels) * 1000) / 1000;
    result.push({ playerId, duels, won, winRate });
  }

  result.sort((a, b) => {
    if (b.won !== a.won) return b.won - a.won;
    // playerId may be number or string – use default comparison
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = {
  aerialDuels
};
