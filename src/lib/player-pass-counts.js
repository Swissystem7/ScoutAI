/**
 * Count pass attempts per player from a list of StatsBomb events.
 *
 * The function is pure: it never mutates its input and returns a new array.
 *
 * @param {unknown} events - Expected to be an array of objects with at least
 *   `{ playerId: <any>, type: <string> }`.
 * @returns {Array<{ playerId: any, passes: number }>} Sorted by passes
 *   descending, then playerId ascending. Returns an empty array for non‑array
 *   input.
 */
function playerPassCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const ev of events) {
    // Guard against malformed entries
    if (
      ev == null ||
      typeof ev !== 'object' ||
      ev.type !== 'Pass' ||
      ev.playerId === undefined ||
      ev.playerId === null
    ) {
      continue;
    }
    const key = ev.playerId;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const result = Array.from(counts, ([playerId, passes]) => ({ playerId, passes }));

  result.sort((a, b) => {
    if (a.passes !== b.passes) return b.passes - a.passes;
    // When passes are equal, sort by playerId ascending.
    // Works for numbers and strings; fallback to string comparison.
    if (typeof a.playerId === 'number' && typeof b.playerId === 'number') {
      return a.playerId - b.playerId;
    }
    return String(a.playerId).localeCompare(String(b.playerId));
  });

  return result;
}

module.exports = {
  playerPassCounts
};
