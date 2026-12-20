/**
 * Count "Block" events per team.
 *
 * @param {unknown} events - Expected to be an array of objects with at least
 *   `{ type: string, team: string }`.
 * @returns {{team:string,blocks:number}[]} Array of team block counts sorted
 *   by descending block count then ascending team name. Returns an empty
 *   array for non‑array input.
 */
function teamBlockCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const ev of events) {
    // Guard against malformed entries
    if (
      ev == null ||
      typeof ev !== 'object' ||
      ev.type !== 'Block' ||
      typeof ev.team !== 'string' ||
      ev.team === ''
    ) {
      continue;
    }

    const current = counts.get(ev.team) || 0;
    counts.set(ev.team, current + 1);
  }

  const result = Array.from(counts, ([team, blocks]) => ({ team, blocks }));
  result.sort((a, b) => b.blocks - a.blocks || a.team.localeCompare(b.team));
  return result;
}

module.exports = {
  teamBlockCounts
};
