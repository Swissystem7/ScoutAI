/**
 * Count clearance events per player.
 *
 * playerClearanceCounts(events) iterates over an array of event objects
 * and counts how many events have `type === 'Clearance'` and a defined
 * `playerId`. The function returns a new array of objects:
 *   [{ playerId, clearances }, ...]
 * sorted by clearances descending, then playerId ascending.
 * Non‑array input yields an empty array. The input array is never mutated.
 */

function playerClearanceCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // playerId -> clearances

  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    if (ev.type !== 'Clearance') continue;
    const pid = ev.playerId;
    if (pid === undefined || pid === null) continue;
    counts.set(pid, (counts.get(pid) || 0) + 1);
  }

  const result = [];
  for (const [playerId, clearances] of counts.entries()) {
    result.push({ playerId, clearances });
  }

  result.sort((a, b) => {
    if (b.clearances !== a.clearances) return b.clearances - a.clearances;
    // tie‑break by playerId ascending (numeric if possible, otherwise lexical)
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = {
  playerClearanceCounts
};
