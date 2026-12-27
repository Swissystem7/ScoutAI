'use strict';

/**
 * Pure aggregation of cross share of passes per team.
 *
 * Input: an array of event objects of the form { team, type, cross }.
 * Considers only events whose type is "pass" (case-insensitive) with a valid
 * team (non-empty string or finite number, normalised with String(team).trim()).
 * A pass is counted as a cross only when cross === true.
 * Returns [{ team, passes, crosses, crossShare }] sorted by crossShare
 * descending, then team ascending. Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function normalizeTeam(value) {
  if (typeof value !== 'string' && !(typeof value === 'number' && Number.isFinite(value))) {
    return '';
  }
  return String(value).trim();
}

/**
 * Measure the cross share of passes for each team.
 * @param {unknown} events
 * @returns {{ team: string, passes: number, crosses: number, crossShare: number }[]}
 */
function teamCrossShare(events) {
  if (!Array.isArray(events)) return [];

  const totals = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;

    const team = normalizeTeam(event.team);
    if (!team) continue;

    let entry = totals.get(team);
    if (!entry) {
      entry = { passes: 0, crosses: 0 };
      totals.set(team, entry);
    }

    entry.passes += 1;
    if (event.cross === true) {
      entry.crosses += 1;
    }
  }

  return [...totals.entries()]
    .map(([team, { passes, crosses }]) => ({
      team,
      passes,
      crosses,
      crossShare: Math.round((crosses / passes) * 1000) / 1000
    }))
    .sort((a, b) => b.crossShare - a.crossShare || a.team.localeCompare(b.team));
}

module.exports = {
  teamCrossShare
};
