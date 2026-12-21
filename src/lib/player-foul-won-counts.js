'use strict';

/**
 * Count fouls won for each player from match events.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function typeName(event) {
  return isObject(event.type) && typeof event.type.name === 'string'
    ? event.type.name
    : typeof event.type === 'string'
    ? event.type
    : null;
}

function playerName(event) {
  if (isObject(event.player)) {
    const name = event.player.name;
    if (typeof name === 'string' && name !== '') return name;
  } else if (typeof event.player === 'string' && event.player !== '') {
    return event.player;
  }
  return null;
}

function playerFoulWonCounts(events) {
  if (!Array.isArray(events)) return [];
  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    const tName = typeName(event);
    if (tName === null || tName.toLowerCase() !== 'foul-won') continue;
    const pName = playerName(event);
    if (pName === null) continue;

    counts.set(pName, (counts.get(pName) || 0) + 1);
  }

  const result = [];
  for (const [player, foulsWon] of counts.entries()) {
    result.push({ player, foulsWon });
  }

  result.sort((a, b) => {
    if (b.foulsWon !== a.foulsWon) {
      return b.foulsWon - a.foulsWon;
    }
    return a.player.localeCompare(b.player);
  });

  return result;
}

module.exports = {
  playerFoulWonCounts
};
