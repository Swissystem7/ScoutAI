/**
 * Count switches of play per team from StatsBomb match events.
 *
 * Input: an array of event objects, e.g.
 *   { type: { name: 'Pass' }, team: { name: 'A' }, switch: true }
 *
 * Output: an array of objects:
 *   { team: 'Team Name', switches: count }
 * sorted by switches descending then team ascending.
 * Non-array input or malformed events return safe defaults.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function typeName(event) {
  return isObject(event.type) && typeof event.type.name === 'string' ? event.type.name : null;
}

function teamName(event) {
  return isObject(event.team) && typeof event.team.name === 'string' && event.team.name
    ? event.team.name
    : null;
}

/**
 * Count switches of play per team.
 * @param {unknown} events
 * @returns {Array<{ team: string, switches: number }>}
 */
function switchCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeName(event) !== 'Pass') continue;
    if (event.switch !== true) continue;

    const team = teamName(event);
    if (!team) continue;

    counts.set(team, (counts.get(team) || 0) + 1);
  }

  const result = [];
  for (const [team, switches] of counts.entries()) {
    result.push({ team, switches });
  }

  result.sort((a, b) => b.switches - a.switches || a.team.localeCompare(b.team));

  return result;
}

module.exports = {
  switchCounts
};
