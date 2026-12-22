'use strict';

/**
 * Average shot distance per player.
 *
 * Input: an array of events, e.g. { player: 'A', type: 'shot', distance: 12.5 }.
 * Only events whose type is "shot" (case-insensitive) and whose distance is a
 * finite number >= 0 are considered. A record that is null, not an object, or
 * whose player is empty after trim is ignored; player may be a non-empty
 * string or a finite number and is normalised with String(player).trim().
 *
 * Returns [{ player, shots, avgDistance }] per player, where avgDistance is
 * the mean shot distance rounded to 2 decimals, sorted by avgDistance
 * descending, then player ascending. Non-array input returns [].
 */

function playerKey(player) {
  if (typeof player === 'string') {
    const normalised = player.trim();
    return normalised === '' ? null : normalised;
  }
  if (typeof player === 'number' && Number.isFinite(player)) {
    const normalised = String(player).trim();
    return normalised === '' ? null : normalised;
  }
  return null;
}

function playerShotDistanceAverage(events) {
  if (!Array.isArray(events)) return [];
  const byPlayer = new Map();
  for (const event of events) {
    if (event === null || typeof event !== 'object') continue;
    const player = playerKey(event.player);
    if (player === null) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'shot') continue;
    if (typeof event.distance !== 'number' || !Number.isFinite(event.distance) || event.distance < 0) continue;
    if (!byPlayer.has(player)) byPlayer.set(player, { player, shots: 0, totalDistance: 0 });
    const entry = byPlayer.get(player);
    entry.shots += 1;
    entry.totalDistance += event.distance;
  }
  return [...byPlayer.values()]
    .map((entry) => ({
      player: entry.player,
      shots: entry.shots,
      avgDistance: Math.round((entry.totalDistance / entry.shots) * 100) / 100
    }))
    .sort((a, b) => b.avgDistance - a.avgDistance || (a.player < b.player ? -1 : a.player > b.player ? 1 : 0));
}

module.exports = {
  playerShotDistanceAverage
};
