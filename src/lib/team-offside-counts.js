/**
 * Count offsides per team.
 *
 * Input: an array of event objects, each possibly containing:
 *   { team: 'Team Name', type: 'Offside', ... }
 *
 * Output: an array of objects { team, offsides } sorted by:
 *   1. offsides descending
 *   2. team name ascending (lexicographic)
 *
 * Rules:
 *   - Only events with type exactly equal to the string 'Offside' are counted.
 *   - The event must have a non-empty string `team` property; otherwise it is ignored.
 *   - Non-array input is treated as an empty match and results in an empty array.
 *   - The function is pure: it never mutates its arguments.
 */

function teamOffsideCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const ev of events) {
    if (ev?.type !== 'Offside') continue;
    const team = ev.team;
    if (typeof team !== 'string' || team === '') continue;
    counts.set(team, (counts.get(team) || 0) + 1);
  }

  const result = Array.from(counts.entries()).map(([team, offsides]) => ({
    team,
    offsides
  }));

  result.sort((a, b) => {
    if (b.offsides !== a.offsides) return b.offsides - a.offsides;
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamOffsideCounts
};
