/**
 * Pure counting of throw-in events per team.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Pass', passType: 'Throw-in' }
 *
 * A throw-in is an event with:
 *   - type === 'Pass'
 *   - passType === 'Throw-in'
 *   - a non-empty string team
 *
 * Output: array of { team, throwIns } sorted by throwIns descending, then team ascending.
 * Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function validTeam(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Count throw-ins per team from an array of event objects.
 * @param {unknown} events
 * @returns {{ team: string, throwIns: number }[]}
 */
function throwInCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Pass' || event.passType !== 'Throw-in') continue;
    if (!validTeam(event.team)) continue;

    counts.set(event.team, (counts.get(event.team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, throwIns]) => ({ team, throwIns }))
    .sort((a, b) => b.throwIns - a.throwIns || a.team.localeCompare(b.team));
}

module.exports = {
  throwInCounts
};
