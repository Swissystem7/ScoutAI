'use strict';

/**
 * Count set-piece shots per player.
 *
 * An event counts when its type is 'shot' (case-insensitive) and its
 * playPattern is one of 'from corner', 'from free kick', 'from throw in'
 * or 'from goal kick' (case-insensitive). A player is a non-empty string
 * or a finite number, normalised with String(player).trim(); records that
 * are null, not an object, or whose player is empty after trim are ignored.
 * Non-array input returns an empty array. Inputs are never mutated.
 */

const SET_PIECE_PLAY_PATTERNS = new Set(['from corner', 'from free kick', 'from throw in', 'from goal kick']);

function normalizePlayer(player) {
  if (typeof player === 'string') {
    const normalized = player.trim();
    return normalized === '' ? null : normalized;
  }
  if (typeof player === 'number' && Number.isFinite(player)) return String(player).trim();
  return null;
}

function normalizedText(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : null;
}

function playerSetPieceShots(events) {
  if (!Array.isArray(events)) return [];
  const counts = new Map();
  for (const event of events) {
    if (event === null || typeof event !== 'object') continue;
    const player = normalizePlayer(event.player);
    if (player === null) continue;
    if (normalizedText(event.type) !== 'shot') continue;
    if (!SET_PIECE_PLAY_PATTERNS.has(normalizedText(event.playPattern))) continue;
    counts.set(player, (counts.get(player) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([player, setPieceShots]) => ({ player, setPieceShots }))
    .sort((a, b) => b.setPieceShots - a.setPieceShots || a.player.localeCompare(b.player));
}

module.exports = {
  playerSetPieceShots
};
