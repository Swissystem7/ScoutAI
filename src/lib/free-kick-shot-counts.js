/**
 * Pure counting of free kick shots per team from match events.
 *
 * Input: an array of event objects:
 *   { team: string, type: string, shotType: string }
 *
 * Rules:
 *   - Count events with type === 'Shot', shotType === 'Free Kick', and a non-empty team.
 *   - Return [{ team, freeKickShots }] sorted by freeKickShots descending, then team ascending.
 *   - Non-array input returns [].
 *   - Malformed / non-object events or events with missing fields are ignored.
 *   - Pure and deterministic; input is never mutated.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function nonEmptyTeam(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

/**
 * Count free kick shots per team from an array of events.
 * @param {unknown} events
 * @returns {Array<{ team: string, freeKickShots: number }>}
 */
function freeKickShotCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Shot' || event.shotType !== 'Free Kick') continue;
    const team = nonEmptyTeam(event.team);
    if (team === null) continue;
    counts.set(team, (counts.get(team) || 0) + 1);
  }

  const result = [];
  for (const [team, freeKickShots] of counts.entries()) {
    result.push({ team, freeKickShots });
  }

  result.sort((a, b) => b.freeKickShots - a.freeKickShots || a.team.localeCompare(b.team));

  return result;
}

module.exports = {
  freeKickShotCounts
};
