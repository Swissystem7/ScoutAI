'use strict';

/**
 * Pure measurement of forward pass share per player.
 *
 * Input: an array of event objects of the form { player, type, startX, endX }.
 * Only events whose type is 'pass' (case-insensitive) and whose startX and
 * endX are finite numbers are considered. A pass is forward when endX > startX.
 * Player may be a non-empty string or a finite number, normalised with
 * String(player).trim(); records that are null, not objects, or whose player
 * is empty after trim are ignored.
 * Returns [{ player, passes, forwardPasses, forwardShare }] sorted by
 * forwardShare descending, then player ascending, where forwardShare is
 * forwardPasses / passes rounded to 3 decimals. Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function normalisePlayer(player) {
  if (typeof player !== 'string' && !isFiniteNumber(player)) return null;
  const normalised = String(player).trim();
  return normalised.length > 0 ? normalised : null;
}

function round3(value) {
  return Math.round(value * 1e3) / 1e3;
}

/**
 * Measure forward pass share per player.
 * @param {unknown} events
 * @returns {{ player: string, passes: number, forwardPasses: number, forwardShare: number }[]}
 */
function playerForwardPassShare(events) {
  if (!Array.isArray(events)) return [];

  const byPlayer = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;
    if (!isFiniteNumber(event.startX) || !isFiniteNumber(event.endX)) continue;

    const player = normalisePlayer(event.player);
    if (player === null) continue;

    let entry = byPlayer.get(player);
    if (!entry) {
      entry = { player, passes: 0, forwardPasses: 0, forwardShare: 0 };
      byPlayer.set(player, entry);
    }

    entry.passes += 1;
    if (event.endX > event.startX) entry.forwardPasses += 1;
  }

  return [...byPlayer.values()]
    .map((entry) => ({
      player: entry.player,
      passes: entry.passes,
      forwardPasses: entry.forwardPasses,
      forwardShare: entry.passes > 0 ? round3(entry.forwardPasses / entry.passes) : 0
    }))
    .sort((a, b) => b.forwardShare - a.forwardShare || a.player.localeCompare(b.player));
}

module.exports = {
  playerForwardPassShare
};
