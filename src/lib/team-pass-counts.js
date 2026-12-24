/**
 * Count pass attempts per team from StatsBomb events.
 *
 * teamPassCounts(events) returns an array of objects:
 *   [{ team: string, passes: number }, ...]
 *
 * Only events with `type === 'Pass'` and a non‑empty `team` string are counted.
 * The result is sorted by descending pass count, then ascending team name.
 * Non‑array input yields an empty array. The input array is never mutated.
 */

function teamPassCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    if (ev.type !== 'Pass') continue;
    const team = ev.team;
    if (typeof team !== 'string' || team === '') continue;

    const prev = counts.get(team) || 0;
    counts.set(team, prev + 1);
  }

  const result = Array.from(counts, ([team, passes]) => ({ team, passes }));

  result.sort((a, b) => {
    if (b.passes !== a.passes) return b.passes - a.passes;
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamPassCounts
};
