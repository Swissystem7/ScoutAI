/**
 * Count switch‑of‑play events per team.
 *
 * An event is counted when:
 *   - event.type === 'Pass'
 *   - event.switch === true
 *   - event.team?.name is a non‑empty string
 *
 * @param {unknown} events  Expected to be an array of event objects.
 * @returns {{team:string, switches:number}[]}  Sorted by switches descending,
 *          then by team name ascending. Returns [] for non‑array input.
 */
function teamSwitchCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // team name -> switch count

  for (const ev of events) {
    if (!ev || typeof ev !== 'object') continue;
    if (ev.type !== 'Pass') continue;
    if (ev.switch !== true) continue;
    const teamObj = ev.team;
    if (!teamObj || typeof teamObj.name !== 'string' || teamObj.name === '') continue;
    const name = teamObj.name;
    counts.set(name, (counts.get(name) || 0) + 1);
  }

  const result = Array.from(counts, ([team, switches]) => ({ team, switches }));
  result.sort((a, b) => {
    if (b.switches !== a.switches) return b.switches - a.switches;
    return a.team.localeCompare(b.team);
  });
  return result;
}

module.exports = {
  teamSwitchCounts
};
