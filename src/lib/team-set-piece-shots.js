'use strict';

/**
 * Pure counting of set-piece shots per team from match events.
 *
 * Input: an array of event objects:
 *   { team: string | number, type: string, playPattern: string }
 *
 * Rules:
 *   - Count events whose type is 'shot' (case-insensitive) and whose
 *     playPattern is one of 'corner', 'free-kick' or 'throw-in'
 *     (case-insensitive).
 *   - Team may be a non-empty string or a finite number; it is normalised
 *     with String(team).trim(). Records that are null, not an object, or
 *     whose team is empty after trim are ignored.
 *   - Return [{ team, setPieceShots }] sorted by setPieceShots descending,
 *     then team ascending. Non-array input returns [].
 *   - Pure and deterministic; input is never mutated.
 */

const SET_PIECE_PLAY_PATTERNS = new Set(['corner', 'free-kick', 'throw-in']);

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function normalisedTeam(value) {
  if (typeof value !== 'string' && !(typeof value === 'number' && Number.isFinite(value))) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

function isSetPieceShot(event) {
  if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'shot') return false;
  if (typeof event.playPattern !== 'string') return false;
  return SET_PIECE_PLAY_PATTERNS.has(event.playPattern.toLowerCase());
}

/**
 * Count set-piece shots per team from an array of events.
 * @param {unknown} events
 * @returns {Array<{ team: string, setPieceShots: number }>}
 */
function teamSetPieceShots(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (!isSetPieceShot(event)) continue;
    const team = normalisedTeam(event.team);
    if (team === null) continue;
    counts.set(team, (counts.get(team) || 0) + 1);
  }

  return [...counts.entries()]
    .map(([team, setPieceShots]) => ({ team, setPieceShots }))
    .sort((a, b) => b.setPieceShots - a.setPieceShots || a.team.localeCompare(b.team));
}

module.exports = {
  teamSetPieceShots
};
