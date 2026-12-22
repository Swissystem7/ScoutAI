/**
 * Count goals scored per player from StatsBomb‑style events.
 *
 * The function is pure and deterministic: it never mutates its input.
 *
 * @param {unknown} events - Expected to be an array of event objects.
 *   Each event may contain the properties:
 *     - playerId: identifier of the player who performed the event
 *     - type: string, e.g. 'Shot'
 *     - outcome: string, e.g. 'Goal'
 *
 * @returns {Array<{playerId: any, goals: number}>}
 *   An array of objects, each with a `playerId` and the number of goals
 *   (`goals`) that player scored. The array is sorted by descending goal
 *   count and, for ties, by ascending `playerId`. If `events` is not an
 *   array, an empty array is returned.
 */
function playerGoalCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // playerId -> goal count

  for (const ev of events) {
    // Guard against malformed entries
    if (ev == null || typeof ev !== 'object') continue;
    const { playerId, type, outcome } = ev;
    if (type !== 'Shot' || outcome !== 'Goal') continue;
    if (playerId === undefined || playerId === null) continue;

    const prev = counts.get(playerId) ?? 0;
    counts.set(playerId, prev + 1);
  }

  const result = Array.from(counts, ([playerId, goals]) => ({ playerId, goals }));

  result.sort((a, b) => {
    if (b.goals !== a.goals) return b.goals - a.goals; // descending goals
    // tie‑break by playerId ascending (numeric if possible, otherwise lexical)
    if (typeof a.playerId === 'number' && typeof b.playerId === 'number') {
      return a.playerId - b.playerId;
    }
    return String(a.playerId).localeCompare(String(b.playerId));
  });

  return result;
}

module.exports = {
  playerGoalCounts
};
