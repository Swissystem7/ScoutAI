'use strict';

/**
 * Long pass share per player.
 *
 * Input: an array of event objects of the form { player, type, length }.
 * Only events whose type is 'pass' (case-insensitive) and whose length is a
 * finite number >= 0 are considered. A pass is long when length >= 30.
 * Player may be a non-empty string or a finite number, normalised with
 * String(player).trim(). Records that are null or not an object, or whose
 * player is empty after trim, are ignored.
 * Returns [{ player, passes, longPasses, longShare }] where
 * longShare = longPasses / passes rounded to 3 decimals, sorted by
 * longShare descending, then player ascending. Non-array input returns [].
 * The function is pure and does not mutate its input.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function normalisePlayer(player) {
  if (typeof player === 'string') {
    const trimmed = player.trim();
    return trimmed ? trimmed : null;
  }
  if (typeof player === 'number' && Number.isFinite(player)) {
    const normalised = String(player).trim();
    return normalised ? normalised : null;
  }
  return null;
}

function isPassType(type) {
  return typeof type === 'string' && type.toLowerCase() === 'pass';
}

function isValidLength(length) {
  return typeof length === 'number' && Number.isFinite(length) && length >= 0;
}

/**
 * Compute long pass share per player.
 * @param {unknown} events
 * @returns {{ player: string, passes: number, longPasses: number, longShare: number }[]}
 */
function playerLongPassShare(events) {
  if (!Array.isArray(events)) return [];

  const byPlayer = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;

    const player = normalisePlayer(event.player);
    if (player === null) continue;
    if (!isPassType(event.type)) continue;
    if (!isValidLength(event.length)) continue;

    let entry = byPlayer.get(player);
    if (!entry) {
      entry = { player, passes: 0, longPasses: 0 };
      byPlayer.set(player, entry);
    }
    entry.passes += 1;
    if (event.length >= 30) entry.longPasses += 1;
  }

  const results = [];
  for (const entry of byPlayer.values()) {
    results.push({
      player: entry.player,
      passes: entry.passes,
      longPasses: entry.longPasses,
      longShare: Math.round((entry.longPasses / entry.passes) * 1000) / 1000
    });
  }

  results.sort((a, b) => b.longShare - a.longShare || a.player.localeCompare(b.player));

  return results;
}

module.exports = {
  playerLongPassShare
};
