/**
 * Count offside events per team.
 *
 * Input: an array of event objects, each possibly containing:
 *   { type: 'Offside', team: 'Team Name', ... }
 *
 * Output: an array of objects { team, offsides } sorted by:
 *   1. offsides descending
 *   2. team name ascending (lexicographic)
 *
 * Rules:
 *   - Only events with type exactly equal to the string 'Offside' are counted.
 *   - The event must have a non‑empty string `team` property; otherwise it is ignored.
 *   - Non‑array input is treated as an empty match and results in an empty array.
 *   - The function is pure: it never mutates its arguments.
 */

function offsideCounts(events) {
  // Guard against non‑array input.
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // team -> offsides count

  for (const ev of events) {
    if (!ev || ev.type !== 'Offside') continue;
    const team = ev.team;
    if (typeof team !== 'string' || team === '') continue;
    counts.set(team, (counts.get(team) || 0) + 1);
  }

  // Convert map to array and sort as required.
  const result = Array.from(counts.entries()).map(([team, offsides]) => ({
    team,
    offsides
  }));

  result.sort((a, b) => {
    if (b.offsides !== a.offsides) return b.offsides - a.offsides; // descending offsides
    return a.team.localeCompare(b.team); // ascending team name
  });

  return result;
}

module.exports = {
  offsideCounts
};
