/**
 * Pure counting of miscontrols per player from events.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

/**
 * Count miscontrols per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string|number, miscontrols: number }>}
 */
function playerMiscontrolCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Miscontrol') continue;
    const playerId = event.playerId;
    if (playerId === undefined || playerId === null) continue;

    counts.set(playerId, (counts.get(playerId) || 0) + 1);
  }

  const result = [];
  for (const [playerId, miscontrols] of counts.entries()) {
    result.push({ playerId, miscontrols });
  }

  result.sort((a, b) => {
    if (b.miscontrols !== a.miscontrols) {
      return b.miscontrols - a.miscontrols;
    }
    // playerId ascending sorting
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = {
  playerMiscontrolCounts
};
