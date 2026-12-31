/**
 * Substitution minutes aggregation module (CommonJS, matching src/lib/statsbomb-events.js style).
 *
 * Input: an array of event objects, e.g.
 *   { team: { name: 'Team A' }, type: { name: 'Substitution' }, minute: 45 }
 *   or flat objects { team: 'Team A', type: 'Substitution', minute: 45 }, or team name string.
 *
 * Output:
 *   - substitutionMinutes(events): returns [{ team, substitutions, minutes }]
 *     where minutes is the sorted ascending list of substitution minutes, sorted by team ascending.
 *     Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function getTeamName(event) {
  if (!isObject(event)) return null;
  const team = event.team;
  if (typeof team === 'string' && team.trim()) {
    return team.trim();
  }
  if (isObject(team) && typeof team.name === 'string' && team.name.trim()) {
    return team.name.trim();
  }
  return null;
}

function getTypeName(event) {
  if (!isObject(event)) return null;
  const type = event.type;
  if (typeof type === 'string' && type.trim()) {
    return type.trim();
  }
  if (isObject(type) && typeof type.name === 'string' && type.name.trim()) {
    return type.name.trim();
  }
  return null;
}

function getMinute(event) {
  if (!isObject(event)) return null;
  const minute = event.minute;
  if (typeof minute === 'number' && Number.isFinite(minute)) {
    return minute;
  }
  return null;
}

/**
 * Collect substitution minutes per team.
 * @param {unknown} events
 * @returns {Array<{ team: string, substitutions: number, minutes: number[] }>}
 */
function substitutionMinutes(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const map = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;

    const team = getTeamName(event);
    if (!team) continue;

    const type = getTypeName(event);
    if (type !== 'Substitution') continue;

    const minute = getMinute(event);
    if (minute === null) continue;

    if (!map.has(team)) {
      map.has(team); // just to be sure or set map
      map.set(team, []);
    }
    map.get(team).push(minute);
  }

  const result = [];
  for (const [team, minutes] of map.entries()) {
    minutes.sort((a, b) => a - b);
    result.push({
      team,
      substitutions: minutes.length,
      minutes
    });
  }

  result.sort((a, b) => a.team.localeCompare(b.team));
  return result;
}

module.exports = {
  substitutionMinutes
};
