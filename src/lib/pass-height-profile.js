/**
 * Profile pass heights into ground, low, high, and other buckets per team.
 *
 * Input: an array of event objects, each with at least:
 *   { team: string | { name: string }, type: string, height: string }
 *
 * Only events where `type === 'Pass'` and `team` is a non-empty team are considered.
 *
 * Height categories:
 *   - 'Ground Pass' -> ground
 *   - 'Low Pass'    -> low
 *   - 'High Pass'   -> high
 *   - anything else -> other
 *
 * Returns an array of objects, one per team, sorted by `team` ascending:
 *   {
 *     team,
 *     ground: count of ground passes,
 *     low:    count of low passes,
 *     high:   count of high passes,
 *     other:  count of other/unknown height passes,
 *     total:  total passes counted for the team
 *   }
 *
 * If `events` is not an array, an empty array is returned.
 * The function is pure – it does not modify its input.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function getTeamName(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (isObject(value) && typeof value.name === 'string') {
    const trimmed = value.name.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

function passHeightProfile(events) {
  if (!Array.isArray(events)) return [];

  const stats = new Map(); // key: teamName, value: { ground, low, high, other, total }

  for (const ev of events) {
    if (!isObject(ev)) continue;
    if (ev.type !== 'Pass') continue;
    const team = getTeamName(ev.team);
    if (!team) continue;

    if (!stats.has(team)) {
      stats.set(team, { ground: 0, low: 0, high: 0, other: 0, total: 0 });
    }
    const rec = stats.get(team);

    const height = ev.height;
    if (height === 'Ground Pass') {
      rec.ground += 1;
    } else if (height === 'Low Pass') {
      rec.low += 1;
    } else if (height === 'High Pass') {
      rec.high += 1;
    } else {
      rec.other += 1;
    }
    rec.total += 1;
  }

  const result = [];
  for (const [team, rec] of stats.entries()) {
    result.push({
      team,
      ground: rec.ground,
      low: rec.low,
      high: rec.high,
      other: rec.other,
      total: rec.total
    });
  }

  result.sort((a, b) => a.team.localeCompare(b.team));

  return result;
}

module.exports = {
  passHeightProfile
};
