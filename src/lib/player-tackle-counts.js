/**
 * Count tackle events per player.
 *
 * @param {unknown} events - Expected to be an array of event objects.
 * @returns {Array<{playerId: any, tackles: number}>}
 *
 * Each event with `type === 'Tackle'` and a defined `playerId` contributes
 * one tackle to that player. The result is sorted by tackles descending,
 * then by playerId ascending. Non‑array input yields an empty array.
 */
function playerTackleCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const ev of events) {
    if (ev && ev.type === 'Tackle' && ev.playerId != null) {
      const key = ev.playerId;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
  }

  const result = [...counts.entries()].map(([playerId, tackles]) => ({
    playerId,
    tackles
  }));

  result.sort((a, b) => {
    if (b.tackles !== a.tackles) return b.tackles - a.tackles;
    // tie‑break by playerId ascending (numeric if possible, else string)
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = {
  playerTackleCounts
};
