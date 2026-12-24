'use strict';

/**
 * Pure aggregation of penalties taken and scored per team.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Blue FC', type: 'penalty', scored: true }
 *
 * A penalty is an event with:
 *   - a non-empty string team
 *   - type === 'penalty' (case-insensitive)
 *   - a boolean scored
 *
 * Output:
 *   [{ team, taken, scored, missed }] sorted by taken descending, then team ascending,
 *   where missed = taken - scored.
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
 * @returns {{ team: string, taken: number, scored: number, missed: number }[]}
 */
function teamPenaltyCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (!isNonEmptyString(event.team)) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'penalty') continue;
    if (typeof event.scored !== 'boolean') continue;

    const team = event.team;
    let entry = counts.get(team);
    if (!entry) {
      entry = { team, taken: 0, scored: 0 };
      counts.set(team, entry);
    }

    entry.taken += 1;
    if (event.scored) {
      entry.scored += 1;
    }
  }

  return [...counts.values()]
    .map((entry) => ({
      team: entry.team,
      taken: entry.taken,
      scored: entry.scored,
      missed: entry.taken - entry.scored
    }))
    .sort((a, b) => b.taken - a.taken || a.team.localeCompare(b.team));
}

module.exports = {
  teamPenaltyCounts
};
