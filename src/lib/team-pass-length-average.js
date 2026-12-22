'use strict';

/**
 * Average pass length per team.
 *
 * Input: an array of record objects of the form { team, type, length }.
 * Only records whose type is 'pass' (case-insensitive) and whose length is a
 * finite number >= 0 count. Team may be a non-empty string or a finite number
 * and is normalised with String(team).trim(); records that are null, not an
 * object, or whose team is empty after trim are ignored.
 * Returns [{ team, passes, avgLength }] where avgLength is the mean pass
 * length rounded to 2 decimals, sorted by avgLength descending, then team
 * ascending. Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function normalisedTeam(team) {
  if (typeof team === 'string') return team.trim();
  if (typeof team === 'number' && Number.isFinite(team)) return String(team).trim();
  return '';
}

/**
 * Compute the average pass length for each team.
 * @param {unknown} events
 * @returns {{ team: string, passes: number, avgLength: number }[]}
 */
function teamPassLengthAverage(events) {
  if (!Array.isArray(events)) return [];

  const totals = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;

    const team = normalisedTeam(event.team);
    if (!team) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;
    if (typeof event.length !== 'number' || !Number.isFinite(event.length) || event.length < 0) continue;

    const bucket = totals.get(team) || { team, passes: 0, totalLength: 0 };
    bucket.passes += 1;
    bucket.totalLength += event.length;
    totals.set(team, bucket);
  }

  return [...totals.values()]
    .map(({ team, passes, totalLength }) => ({
      team,
      passes,
      avgLength: Math.round((totalLength / passes) * 100) / 100
    }))
    .sort((a, b) => b.avgLength - a.avgLength || a.team.localeCompare(b.team));
}

module.exports = {
  teamPassLengthAverage
};
