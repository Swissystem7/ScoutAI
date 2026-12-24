/**
 * Measurement of possession length per team from match events.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Team A', possession: 1, duration: 5.5 }
 *   or { team: { name: 'Team A' }, possession: 1, duration: 5.5 }
 *
 * Output:
 *   Array of objects: [{ team, possessions, totalSeconds, averageSeconds }]
 *   Sorted by team ascending. Totals and averages rounded to 2 decimals.
 *   Ignoring entries with missing team or invalid duration.
 *   Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function teamName(event) {
  if (!isObject(event)) return null;
  const t = event.team;
  if (typeof t === 'string' && t.trim() !== '') return t;
  if (isObject(t) && typeof t.name === 'string' && t.name.trim() !== '') return t.name;
  return null;
}

function isValidDuration(duration) {
  return typeof duration === 'number' && Number.isFinite(duration) && duration >= 0;
}

/**
 * Measure possession length per team.
 * @param {unknown} events
 * @returns {Array<{ team: string, possessions: number, totalSeconds: number, averageSeconds: number }>}
 */
function possessionLength(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const teamMap = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    const team = teamName(event);
    if (team === null) continue;
    if (!isValidDuration(event.duration)) continue;

    const possession = event.possession;
    const duration = event.duration;

    if (!teamMap.has(team)) {
      teamMap.set(team, new Map());
    }
    const possessionMap = teamMap.get(team);
    const currentDuration = possessionMap.get(possession) || 0;
    possessionMap.set(possession, currentDuration + duration);
  }

  const results = [];
  for (const [team, possessionMap] of teamMap.entries()) {
    const possessionsCount = possessionMap.size;
    let totalSeconds = 0;
    for (const d of possessionMap.values()) {
      totalSeconds += d;
    }
    const averageSeconds = possessionsCount > 0 ? totalSeconds / possessionsCount : 0;

    results.push({
      team,
      possessions: possessionsCount,
      totalSeconds: Math.round(totalSeconds * 100) / 100,
      averageSeconds: Math.round(averageSeconds * 100) / 100
    });
  }

  results.sort((a, b) => a.team.localeCompare(b.team));
  return results;
}

module.exports = {
  possessionLength
};
