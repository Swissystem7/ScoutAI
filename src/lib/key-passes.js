const isObject = (value) => value !== null && typeof value === 'object';

/**
 * Count key passes and assists per player.
 * @param {Array} events - array of event objects: { playerId, type, shotAssist, goalAssist }
 * @returns {Array} [{ playerId, passes, keyPasses, assists }] sorted by keyPasses desc, assists desc, playerId asc
 */
function keyPasses(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const map = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    const { playerId } = event;
    if (playerId === undefined || playerId === null) continue;

    if (!map.has(playerId)) {
      map.set(playerId, {
        playerId,
        passes: 0,
        keyPasses: 0,
        assists: 0
      });
    }

    const stats = map.get(playerId);

    if (event.type === 'Pass') {
      stats.passes += 1;
      if (event.shotAssist === true) {
        stats.keyPasses += 1;
      }
      if (event.goalAssist === true) {
        stats.assists += 1;
      }
    }
  }

  const result = [];
  for (const stats of map.values()) {
    if (stats.passes > 0) {
      result.push(stats);
    }
  }

  result.sort((a, b) => {
    if (b.keyPasses !== a.keyPasses) {
      return b.keyPasses - a.keyPasses;
    }
    if (b.assists !== a.assists) {
      return b.assists - a.assists;
    }
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = {
  keyPasses
};
