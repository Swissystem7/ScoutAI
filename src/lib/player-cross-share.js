'use strict';

/**
 * Measure cross share of passes for each player.
 *
 * Each event is expected to have { player, type, cross }.
 * Only events whose type is "pass" (case-insensitive) are counted.
 * A pass counts as a cross only when cross === true.
 *
 * @param {unknown} events
 * @returns {Array<{ player: string, passes: number, crosses: number, crossShare: number }>}
 */
function normalisePlayer(player) {
  if (typeof player !== 'string' && !(typeof player === 'number' && Number.isFinite(player))) {
    return null;
  }
  const trimmed = String(player).trim();
  return trimmed.length > 0 ? trimmed : null;
}

function playerCrossShare(events) {
  if (!Array.isArray(events)) return [];

  const totals = new Map();

  for (const event of events) {
    if (event === null || typeof event !== 'object') continue;
    const player = normalisePlayer(event.player);
    if (player === null) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;

    let entry = totals.get(player);
    if (entry === undefined) {
      entry = { player, passes: 0, crosses: 0 };
      totals.set(player, entry);
    }

    entry.passes += 1;
    if (event.cross === true) {
      entry.crosses += 1;
    }
  }

  return [...totals.values()]
    .map(({ player, passes, crosses }) => ({
      player,
      passes,
      crosses,
      crossShare: Math.round((crosses / passes) * 1000) / 1000
    }))
    .sort((a, b) => b.crossShare - a.crossShare || a.player.localeCompare(b.player));
}

module.exports = {
  playerCrossShare
};
