/**
 * Compute average pass length per player.
 *
 * playerPassLengthAverage(events) expects an array of event objects
 * with at least the following shape:
 *   { playerId: <any>, type: 'Pass', length: <number> }
 *
 * Only events where `type === 'Pass'`, `playerId` is not null/undefined,
 * and `length` is a finite non‑negative number are considered.
 *
 * The function returns an array of objects:
 *   [{ playerId, passes, averageLength }, ...]
 *
 * `passes` is the count of qualifying passes for the player.
 * `averageLength` is the mean of the lengths, rounded to two decimal
 * places.  The result is sorted by `averageLength` descending, then
 * `playerId` ascending (numeric or string order).  If `events` is not
 * an array, an empty array is returned.
 */

function playerPassLengthAverage(events) {
  if (!Array.isArray(events)) return [];

  const stats = new Map(); // playerId -> { sum, count }

  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    if (ev.type !== 'Pass') continue;
    const { playerId, length } = ev;
    if (playerId === undefined || playerId === null) continue;
    if (typeof length !== 'number' || !Number.isFinite(length) || length < 0) continue;

    const entry = stats.get(playerId) || { sum: 0, count: 0 };
    entry.sum += length;
    entry.count += 1;
    stats.set(playerId, entry);
  }

  const result = [];
  for (const [playerId, { sum, count }] of stats.entries()) {
    const avg = Math.round((sum / count) * 100) / 100;
    result.push({ playerId, passes: count, averageLength: avg });
  }

  result.sort((a, b) => {
    if (a.averageLength !== b.averageLength) {
      return b.averageLength - a.averageLength; // descending
    }
    // tie‑breaker: playerId ascending (numeric if possible, else string)
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = {
  playerPassLengthAverage
};
