/**
 * Summarise shots, goals and xG per team.
 *
 * Input: array of event objects with at least {team, type, outcome, xg}
 * Output: array of {team, shots, goals, xg} sorted by team name.
 * xg is summed (finite numbers only) and rounded to 2 decimal places.
 * Non‑array input returns an empty array.
 */

function finiteNumber (value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * Summarise shot events per team.
 * @param {unknown} events
 * @returns {{team:string,shots:number,goals:number,xg:number}[]}
 */
function teamShotSummary (events) {
  if (!Array.isArray(events)) return [];

  const map = new Map(); // team -> {shots, goals, xg}
  for (const ev of events) {
    if (ev == null || typeof ev !== 'object') continue;
    if (ev.type !== 'Shot') continue;
    const team = ev.team;
    if (typeof team !== 'string' || team === '') continue;

    if (!map.has(team)) {
      map.set(team, { shots: 0, goals: 0, xg: 0 });
    }
    const stats = map.get(team);
    stats.shots += 1;
    if (ev.outcome === 'Goal') {
      stats.goals += 1;
    }
    const xg = finiteNumber(ev.xg);
    if (xg !== null) {
      stats.xg += xg;
    }
  }

  const result = [];
  for (const [team, s] of map.entries()) {
    const roundedXg = Math.round(s.xg * 100) / 100;
    result.push({ team, shots: s.shots, goals: s.goals, xg: roundedXg });
  }

  result.sort((a, b) => a.team.localeCompare(b.team));
  return result;
}

module.exports = {
  teamShotSummary
};
