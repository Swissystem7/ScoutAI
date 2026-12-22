/**
 * Compute average shot distance per team.
 *
 * The function is pure and deterministic. It does not modify the input
 * array or any of its objects.
 *
 * @param {unknown} events - Expected to be an array of event objects.
 * @returns {Array<{team: string, shots: number, avgDistance: number}>}
 *   An array of result objects sorted by avgDistance descending,
 *   then by team name ascending.
 */
function teamShotDistanceAverage(events) {
  // Guard: non‑array input returns empty array.
  if (!Array.isArray(events)) return [];

  const aggregates = new Map(); // team -> { sum: number, count: number }

  for (const raw of events) {
    // Skip null / non‑object entries.
    if (raw === null || typeof raw !== 'object') continue;

    const { team, type, distance } = raw;

    // Normalise team to a trimmed string; ignore empty after trim.
    const teamStr = typeof team === 'string' || typeof team === 'number'
      ? String(team).trim()
      : '';
    if (teamStr === '') continue;

    // Type must be a string equal to 'shot' (case‑insensitive).
    if (typeof type !== 'string' || type.toLowerCase() !== 'shot') continue;

    // Distance must be a finite number >= 0.
    if (typeof distance !== 'number' || !Number.isFinite(distance) || distance < 0) continue;

    const agg = aggregates.get(teamStr) || { sum: 0, count: 0 };
    agg.sum += distance;
    agg.count += 1;
    aggregates.set(teamStr, agg);
  }

  // Build result array.
  const result = [];
  for (const [team, { sum, count }] of aggregates.entries()) {
    const avg = Math.round((sum / count) * 100) / 100; // round to 2 decimals
    result.push({ team, shots: count, avgDistance: avg });
  }

  // Sort: avgDistance descending, then team ascending.
  result.sort((a, b) => {
    if (b.avgDistance !== a.avgDistance) return b.avgDistance - a.avgDistance;
    return a.team < b.team ? -1 : a.team > b.team ? 1 : 0;
  });

  return result;
}

module.exports = {
  teamShotDistanceAverage
};
