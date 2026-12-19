/**
 * Count clearances per player from StatsBomb events.
 *
 * Input: an array of event objects, e.g.
 *   { type: 'Clearance', playerId: 10, head: true }
 *
 * Output: an array of objects:
 *   [{ playerId, clearances, headed }, ...]
 *
 * - Only events with type === 'Clearance' and a defined playerId are counted.
 * - `clearances` is the total number of such events per player.
 * - `headed` counts only those clearances where `head === true`.
 * - Result is sorted by clearances descending, then playerId ascending.
 * - Non‑array input returns an empty array.
 * - Pure function – does not mutate its arguments.
 */

function clearanceCounts(events) {
  if (!Array.isArray(events)) return [];

  const map = new Map(); // key: playerId, value: { clearances, headed }

  for (const ev of events) {
    if (!ev || ev.type !== 'Clearance') continue;
    const pid = ev.playerId;
    if (pid === undefined || pid === null) continue;

    if (!map.has(pid)) map.set(pid, { clearances: 0, headed: 0 });
    const stats = map.get(pid);
    stats.clearances += 1;
    if (ev.head === true) stats.headed += 1;
  }

  const result = Array.from(map.entries()).map(([playerId, { clearances, headed }]) => ({
    playerId,
    clearances,
    headed
  }));

  result.sort((a, b) => {
    if (a.clearances !== b.clearances) return b.clearances - a.clearances;
    // playerId may be number or string – use default comparison
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = {
  clearanceCounts
};
