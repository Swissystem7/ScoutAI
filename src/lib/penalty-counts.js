/**
 * Pure aggregation of penalties taken and scored per team.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'Shot', shotType: 'Penalty', outcome: 'Goal' }
 *
 * A penalty is an event with:
 *   - type === 'Shot'
 *   - shotType === 'Penalty'
 *   - a non-empty string team
 *
 * Output:
 *   [{ team, penalties, scored }] sorted by penalties descending, then team ascending.
 *   Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Count penalties taken and scored per team.
 * @param {unknown} events
 * @returns {{ team: string, penalties: number, scored: number }[]}
 */
function penaltyCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Shot' || event.shotType !== 'Penalty') continue;
    if (!isNonEmptyString(event.team)) continue;

    const team = event.team;
    let entry = counts.get(team);
    if (!entry) {
      entry = { team, penalties: 0, scored: 0 };
      counts.set(team, entry);
    }

    entry.penalties += 1;
    if (event.outcome === 'Goal') {
      entry.scored += 1;
    }
  }

  return [...counts.values()].sort((a, b) => b.penalties - a.penalties || a.team.localeCompare(b.team));
}

module.exports = {
  penaltyCounts
};
