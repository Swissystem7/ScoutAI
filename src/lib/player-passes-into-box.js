'use strict';

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function normalisePlayer(player) {
  if (typeof player === 'string') {
    const trimmed = player.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (typeof player === 'number' && Number.isFinite(player)) {
    const normalised = String(player).trim();
    return normalised.length > 0 ? normalised : null;
  }
  return null;
}

function playerPassesIntoBox(events) {
  if (!Array.isArray(events)) return [];
  const byPlayer = new Map();
  for (const event of events) {
    if (!isObject(event)) continue;
    const player = normalisePlayer(event.player);
    if (player === null) continue;
    if (typeof event.type !== 'string' || event.type.toLowerCase() !== 'pass') continue;
    if (typeof event.endX !== 'number' || !Number.isFinite(event.endX)) continue;
    if (typeof event.endY !== 'number' || !Number.isFinite(event.endY)) continue;
    if (event.endX < 102 || event.endY < 18 || event.endY > 62) continue;
    byPlayer.set(player, (byPlayer.get(player) || 0) + 1);
  }
  return [...byPlayer.entries()]
    .map(([player, passesIntoBox]) => ({ player, passesIntoBox }))
    .sort((a, b) => b.passesIntoBox - a.passesIntoBox || a.player.localeCompare(b.player));
}

module.exports = {
  playerPassesIntoBox
};
