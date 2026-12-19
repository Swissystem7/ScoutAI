/**
 * Count shots on target per player from StatsBomb events.
 *
 * playerShotOnTargetCounts(events) returns an array of objects:
 *   [{ playerId, shotsOnTarget }, ...]
 *
 * - Only events with `type === 'Shot'` and `onTarget === true` are counted.
 * - Events must have a non‑null/undefined `playerId`; otherwise they are ignored.
 * - The result is sorted by `shotsOnTarget` descending, then `playerId` ascending.
 * - Non‑array input yields an empty array.
 * - The function is pure and does not mutate its input.
 */

function playerShotOnTargetCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // playerId -> count

  for (const ev of events) {
    if (
      ev != null &&
      typeof ev === 'object' &&
      ev.type === 'Shot' &&
      ev.onTarget === true &&
      ev.playerId != null
    ) {
      const key = ev.playerId;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
  }

  const result = Array.from(counts.entries()).map(([playerId, shotsOnTarget]) => ({
    playerId,
    shotsOnTarget
  }));

  result.sort((a, b) => {
    if (b.shotsOnTarget !== a.shotsOnTarget) {
      return b.shotsOnTarget - a.shotsOnTarget;
    }
    // Tie‑break by playerId ascending (numeric if possible, otherwise string)
    if (typeof a.playerId === 'number' && typeof b.playerId === 'number') {
      return a.playerId - b.playerId;
    }
    return String(a.playerId).localeCompare(String(b.playerId));
  });

  return result;
}

module.exports = {
  playerShotOnTargetCounts
};
