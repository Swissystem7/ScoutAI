/**
 * Count corner passes taken per team.
 *
 * teamCornerCounts(events) expects an array of event objects where each
 * event may contain:
 *   - team: a non‑empty string identifying the team
 *   - type: the event type (e.g. 'Pass')
 *   - passType: the pass subtype (e.g. 'Corner')
 *
 * The function counts events that satisfy:
 *   type === 'Pass' && passType === 'Corner' && team is a non‑empty string
 *
 * It returns an array of objects `{ team, corners }` sorted by:
 *   1. corners descending
 *   2. team name ascending (lexicographically) for ties
 *
 * Non‑array input yields an empty array. The input array is never mutated.
 */

function teamCornerCounts(events) {
  if (!Array.isArray(events)) return [];

  // Use a Map to accumulate counts without mutating the original array.
  const counts = new Map();

  for (const ev of events) {
    if (
      ev != null &&
      typeof ev === 'object' &&
      ev.type === 'Pass' &&
      ev.passType === 'Corner' &&
      typeof ev.team === 'string' &&
      ev.team
    ) {
      const current = counts.get(ev.team) || 0;
      counts.set(ev.team, current + 1);
    }
  }

  // Transform the map into the required sorted array.
  const result = Array.from(counts, ([team, corners]) => ({ team, corners }));
  result.sort((a, b) => {
    if (b.corners !== a.corners) return b.corners - a.corners; // descending corners
    return a.team.localeCompare(b.team); // ascending team name
  });

  return result;
}

module.exports = {
  teamCornerCounts
};
