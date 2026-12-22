/**
 * Count interception events per team.
 *
 * teamInterceptionCounts(events) returns an array of objects:
 *   [{ team: string, interceptions: number }, ...]
 *
 * - Only events with `type === 'Interception'` are counted.
 * - Events must have a non‑empty string `team` property; otherwise they are ignored.
 * - The returned array is sorted by interceptions descending, then team name ascending.
 * - Non‑array input yields an empty array.
 * - The function is pure: it never mutates its input.
 */

function teamInterceptionCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    if (ev.type !== 'Interception') continue;

    const team = typeof ev.team === 'string' && ev.team ? ev.team : null;
    if (!team) continue;

    counts.set(team, (counts.get(team) || 0) + 1);
  }

  const result = Array.from(counts.entries()).map(([team, interceptions]) => ({
    team,
    interceptions
  }));

  result.sort((a, b) => {
    if (b.interceptions !== a.interceptions) return b.interceptions - a.interceptions;
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamInterceptionCounts
};
