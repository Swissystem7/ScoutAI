/**
 * Count throw‑in passes taken per team.
 *
 * Input: an array of event objects, each possibly containing:
 *   { type: { name: 'Pass' }, team: { name: 'Team A' }, passType: 'Throw-in' }
 *
 * Output: an array of objects { team, throwIns } sorted by:
 *   1. throwIns descending
 *   2. team name ascending (lexicographically)
 *
 * Non‑array input returns an empty array.
 * The function is pure – it never mutates its arguments.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/** Return the team name if present and non‑empty, otherwise null. */
function teamName(event) {
  return isObject(event.team) && typeof event.team.name === 'string' && event.team.name
    ? event.team.name
    : null;
}

/**
 * Count throw‑in passes per team.
 *
 * @param {unknown} events
 * @returns {{team:string,throwIns:number}[]}
 */
function teamThrowInCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map(); // team -> count

  for (const ev of events) {
    if (!isObject(ev)) continue;
    const type = isObject(ev.type) && typeof ev.type.name === 'string' ? ev.type.name : null;
    if (type !== 'Pass') continue;
    if (ev.passType !== 'Throw-in') continue;
    const name = teamName(ev);
    if (name === null) continue;
    counts.set(name, (counts.get(name) || 0) + 1);
  }

  const result = Array.from(counts, ([team, throwIns]) => ({ team, throwIns }));
  result.sort((a, b) => {
    if (b.throwIns !== a.throwIns) return b.throwIns - a.throwIns;
    return a.team.localeCompare(b.team);
  });
  return result;
}

module.exports = {
  teamThrowInCounts
};
