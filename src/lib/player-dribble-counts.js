/**
 * Count successful and failed dribbles per player.
 *
 * playerDribbleCounts(events) expects an array of event objects.
 * Each event may contain:
 *   - playerId: identifier of the player (any type, used as map key)
 *   - type: string, must be exactly 'Dribble' to be counted
 *   - outcome: string, 'Complete' counts as successful, any other value
 *              (including missing/undefined) counts as failed.
 *
 * The function returns an array of objects:
 *   [{ playerId, successful, failed }, ...]
 * sorted by playerId in ascending order. Non‑array input yields [].
 * The input array and its objects are never mutated.
 */

function playerDribbleCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // playerId -> { successful, failed }

  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    if (ev.type !== 'Dribble') continue;
    if (ev.playerId === undefined || ev.playerId === null) continue;

    const key = ev.playerId;
    const entry = counts.get(key) || { successful: 0, failed: 0 };
    if (ev.outcome === 'Complete') {
      entry.successful += 1;
    } else {
      entry.failed += 1;
    }
    counts.set(key, entry);
  }

  const result = [];
  for (const [playerId, { successful, failed }] of counts) {
    result.push({ playerId, successful, failed });
  }

  // Sort by playerId ascending (numeric or lexical)
  result.sort((a, b) => {
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = {
  playerDribbleCounts
};
