/**
 * Count miscontrol events per team.
 *
 * teamMiscontrolCounts(events) returns an array of objects:
 *   [{ team: string, miscontrols: number }, ...]
 * sorted by miscontrols descending, then team name ascending.
 * Non-array input yields [].
 * Events without a non‑empty string team or with a type other than
 * 'Miscontrol' are ignored. Input is never mutated.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/**
 * @param {unknown} events
 * @returns {{team:string, miscontrols:number}[]}
 */
function teamMiscontrolCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const ev of events) {
    if (!isObject(ev)) continue;
    if (ev.type !== 'Miscontrol') continue;
    const team = ev.team;
    if (typeof team !== 'string' || team === '') continue;

    const prev = counts.get(team) ?? 0;
    counts.set(team, prev + 1);
  }

  const result = Array.from(counts, ([team, miscontrols]) => ({ team, miscontrols }));

  result.sort((a, b) => {
    if (b.miscontrols !== a.miscontrols) return b.miscontrols - a.miscontrols;
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamMiscontrolCounts
};
