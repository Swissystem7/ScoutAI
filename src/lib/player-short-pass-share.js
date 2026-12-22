'use strict';

/**
 * Measuring short pass share for each player.
 *
 * Input: an array of event objects of the form { player, type, length }.
 * Only events whose type is "pass" (case-insensitive) and whose length is
 * a finite number >= 0 are considered. A pass is short when length <= 15.
 * The player may be a non-empty string or a finite number; it is normalised
 * with String(player).trim(). Records that are null, not an object, or whose
 * player is empty after trim are ignored.
 * Returns [{ player, passes, shortPasses, shortShare }] per player, where
 * shortShare = shortPasses / passes rounded to 3 decimals, sorted by
 * shortShare descending, then player ascending. Non-array input returns [].
 * The function is pure and does not mutate its input.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function normalizePlayer(player) {
  if (typeof player === 'string') {
    const normalized = player.trim();
    return normalized ? normalized : null;
  }
  if (typeof player === 'number' && Number.isFinite(player)) {
    const normalized = String(player).trim();
    return normalized ? normalized : null;
  }
  return null;
}

function playerShortPassShare(events) {
  if (!Array.isArray(events)) return [];

  const stats = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    const player = normalizePlayer(event.player);
    if (player === null) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;
    const length = event.length;
    if (typeof length !== 'number' || !Number.isFinite(length) || length < 0) continue;

    if (!stats.has(player)) stats.set(player, { passes: 0, shortPasses: 0 });
    const record = stats.get(player);
    record.passes += 1;
    if (length <= 15) record.shortPasses += 1;
  }

  return [...stats.entries()]
    .map(([player, record]) => ({
      player,
      passes: record.passes,
      shortPasses: record.shortPasses,
      shortShare: Math.round((record.shortPasses / record.passes) * 1000) / 1000
    }))
    .sort((a, b) => b.shortShare - a.shortShare || a.player.localeCompare(b.player));
}

module.exports = {
  playerShortPassShare
};
