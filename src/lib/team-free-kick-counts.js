/**
 * Count free kicks taken per team from StatsBomb events.
 *
 * Input: an array of event objects. A free‑kick event is defined as:
 *   { type: { name: 'Pass' }, passType: 'Free Kick', team: { name: 'Team' } }
 *
 * The function returns an array of objects:
 *   [{ team: 'Team', freeKicks: <number> }, …]
 *
 * The result is sorted by freeKicks descending, then by team name ascending.
 * Non‑array input yields an empty array. The input is never mutated.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/**
 * @param {unknown} events
 * @returns {{team:string,freeKicks:number}[]}
 */
function teamFreeKickCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // team name -> count

  for (const ev of events) {
    if (!isObject(ev)) continue;
    const typeName = isObject(ev.type) && typeof ev.type.name === 'string' ? ev.type.name : null;
    if (typeName !== 'Pass') continue;
    if (ev.passType !== 'Free Kick') continue;

    const team = isObject(ev.team) && typeof ev.team.name === 'string' && ev.team.name ? ev.team.name : null;
    if (team === null) continue;

    counts.set(team, (counts.get(team) || 0) + 1);
  }

  const result = Array.from(counts, ([team, freeKicks]) => ({ team, freeKicks }));
  result.sort((a, b) => b.freeKicks - a.freeKicks || a.team.localeCompare(b.team));
  return result;
}

module.exports = {
  teamFreeKickCounts
};
