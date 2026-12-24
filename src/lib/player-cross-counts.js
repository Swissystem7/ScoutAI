/**
 * Count attempted crosses per player from StatsBomb events.
 *
 * The function looks for events where:
 *   - event.type === 'Pass'
 *   - event.cross === true
 *   - event.playerId is defined (not null/undefined)
 *
 * It returns an array of objects `{ playerId, crosses }` sorted by:
 *   1. crosses descending
 *   2. playerId ascending (numeric or lexical)
 *
 * The input array is never mutated.
 *
 * @param {unknown} events
 * @returns {{playerId: any, crosses: number}[]}
 */
function playerCrossCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const ev of events) {
    if (
      ev &&
      typeof ev === 'object' &&
      ev.type === 'Pass' &&
      ev.cross === true &&
      ev.playerId !== undefined &&
      ev.playerId !== null
    ) {
      const key = ev.playerId;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
  }

  const result = Array.from(counts.entries()).map(([playerId, crosses]) => ({
    playerId,
    crosses
  }));

  result.sort((a, b) => {
    if (a.crosses !== b.crosses) return b.crosses - a.crosses;
    // tie‑breaker: ascending playerId (numeric if possible, otherwise lexical)
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = {
  playerCrossCounts
};
