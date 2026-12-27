/**
 * Count "Dispossessed" events per player.
 *
 * Input: an array of event objects, each optionally containing:
 *   - playerId: identifier of the player involved
 *   - type: string describing the event type
 *
 * Output: an array of objects { playerId, dispossessed } sorted by:
 *   1. dispossessed count descending
 *   2. playerId ascending (numeric if possible, otherwise lexical)
 *
 * Non‑array input returns an empty array.
 * The function is pure – it does not modify its arguments.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/**
 * Return a new array with dispossessed counts per player.
 *
 * @param {unknown} events
 * @returns {{ playerId: any, dispossessed: number }[]}
 */
function playerDispossessedCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // playerId -> count

  for (const ev of events) {
    if (!isObject(ev)) continue;
    if (ev.type !== 'Dispossessed') continue;
    if (ev.playerId === undefined || ev.playerId === null) continue;

    const key = ev.playerId;
    counts.set(key, (counts.get(key) || 0) + 1);
  }

  const result = Array.from(counts, ([playerId, dispossessed]) => ({
    playerId,
    dispossessed
  }));

  result.sort((a, b) => {
    // primary: dispossessed descending
    if (b.dispossessed !== a.dispossessed) return b.dispossessed - a.dispossessed;
    // secondary: playerId ascending – try numeric compare first
    const aNum = typeof a.playerId === 'number' ? a.playerId : NaN;
    const bNum = typeof b.playerId === 'number' ? b.playerId : NaN;
    if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) return aNum - bNum;
    // fallback to string comparison
    return String(a.playerId).localeCompare(String(b.playerId));
  });

  return result;
}

module.exports = {
  playerDispossessedCounts
};
