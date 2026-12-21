/**
 * Pure counter of passes played under pressure per team.
 *
 * Input: an array of event objects of the form { team, type, underPressure }.
 * Counts events where type === 'Pass', underPressure === true, and team is a
 * non-empty string. Returns [{ team, underPressurePasses }] sorted by
 * underPressurePasses descending, then team ascending. Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/**
 * Count passes played under pressure per team.
 * @param {unknown} events
 * @returns {{ team: string, underPressurePasses: number }[]}
 */
function teamUnderPressurePasses(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Pass') continue;
    if (event.underPressure !== true) continue;
    if (typeof event.team !== 'string') continue;

    const team = event.team.trim();
    if (!team) continue;

    counts.set(team, (counts.get(team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, underPressurePasses]) => ({ team, underPressurePasses }))
    .sort((a, b) => b.underPressurePasses - a.underPressurePasses || a.team.localeCompare(b.team));
}

module.exports = {
  teamUnderPressurePasses
};
