/**
 * Count ball carry events per team.
 *
 * @param {unknown} events - Expected to be an array of event objects.
 * @returns {Array<{team: string, carries: number}>}
 *   An array of objects, each with a team name and the number of carries,
 *   sorted by carries descending then team name ascending.
 *   Returns an empty array for non‑array input.
 *
 * The function is pure: it never mutates its input.
 */
function teamCarryCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // team name -> carry count

  for (const ev of events) {
    // Guard against malformed entries
    if (
      ev == null ||
      typeof ev !== 'object' ||
      ev.type !== 'Carry' ||
      typeof ev.team !== 'string' ||
      ev.team === ''
    ) {
      continue;
    }

    const team = ev.team;
    counts.set(team, (counts.get(team) ?? 0) + 1);
  }

  const result = Array.from(counts, ([team, carries]) => ({ team, carries }));
  result.sort((a, b) => {
    if (b.carries !== a.carries) return b.carries - a.carries;
    return a.team.localeCompare(b.team);
  });
  return result;
}

module.exports = {
  teamCarryCounts
};
