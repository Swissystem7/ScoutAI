'use strict';

/**
 * Pure computation of backward pass share per team from match event data.
 *
 * Input: an array of event objects of shape { team, type, startX, endX }
 *   - team: non-empty string or finite number (normalised with String(team).trim())
 *   - type: 'pass' (case-insensitive)
 *   - startX, endX: finite numbers; a pass is backward when endX < startX
 *
 * Output: an array of { team, passes, backwardPasses, backwardShare } objects
 *   - backwardShare = Math.round((backwardPasses / passes) * 1000) / 1000
 *   - sorted by backwardShare descending, then team ascending
 *   - non-array input returns []
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function normalizeTeam(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (isFiniteNumber(value)) {
    return String(value).trim();
  }
  return null;
}

function roundTo3(value) {
  return Math.round(value * 1000) / 1000;
}

/**
 * Measure backward pass share for each team.
 * @param {unknown} events
 * @returns {Array<{ team: string, passes: number, backwardPasses: number, backwardShare: number }>}
 */
function teamBackwardPassShare(events) {
  if (!Array.isArray(events)) return [];

  const byTeam = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;

    const team = normalizeTeam(event.team);
    if (team === null) continue;

    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;
    if (!isFiniteNumber(event.startX) || !isFiniteNumber(event.endX)) continue;

    let entry = byTeam.get(team);
    if (!entry) {
      entry = { team, passes: 0, backwardPasses: 0 };
      byTeam.set(team, entry);
    }

    entry.passes += 1;
    if (event.endX < event.startX) {
      entry.backwardPasses += 1;
    }
  }

  return [...byTeam.values()]
    .map((entry) => ({
      team: entry.team,
      passes: entry.passes,
      backwardPasses: entry.backwardPasses,
      backwardShare: roundTo3(entry.backwardPasses / entry.passes)
    }))
    .sort((a, b) => b.backwardShare - a.backwardShare || a.team.localeCompare(b.team));
}

module.exports = {
  teamBackwardPassShare
};
