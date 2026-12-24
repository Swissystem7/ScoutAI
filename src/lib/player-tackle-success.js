'use strict';

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function round3(value) {
  return Math.round(value * 1000) / 1000;
}

/**
 * Compute tackle success rate per player from events.
 * @param {unknown} events
 * @returns {Array<{ player: string, attempted: number, won: number, successRate: number }>}
 */
function playerTackleSuccess(events) {
  if (!Array.isArray(events)) return [];

  const byPlayer = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (typeof event.player !== 'string' || event.player.trim().length === 0) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'tackle') continue;
    if (typeof event.won !== 'boolean') continue;

    let entry = byPlayer.get(event.player);
    if (!entry) {
      entry = { player: event.player, attempted: 0, won: 0 };
      byPlayer.set(event.player, entry);
    }

    entry.attempted += 1;
    if (event.won) {
      entry.won += 1;
    }
  }

  const results = [];
  for (const entry of byPlayer.values()) {
    results.push({
      player: entry.player,
      attempted: entry.attempted,
      won: entry.won,
      successRate: round3(entry.won / entry.attempted)
    });
  }

  results.sort((a, b) => b.successRate - a.successRate || a.player.localeCompare(b.player));

  return results;
}

module.exports = {
  playerTackleSuccess
};
