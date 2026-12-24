/**
 * Counting touches in each third of the pitch per player.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 1, location: [x, y] }
 *
 * Output per player:
 *   [{ playerId, defensive, middle, attacking, total }]
 * sorted by playerId ascending.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/**
 * Count touches in each third of the pitch per player.
 * @param {unknown} events
 * @param {number} [pitchLength=120]
 * @returns {Object[]}
 */
function touchThirds(events, pitchLength = 120) {
  const L = finiteNumber(pitchLength) && pitchLength > 0 ? pitchLength : 120;
  const third = L / 3;
  const playerMap = new Map();

  for (const event of Array.isArray(events) ? events : []) {
    if (!isObject(event)) continue;
    const { playerId, location } = event;
    if (playerId === undefined || playerId === null) continue;
    if (!Array.isArray(location) || location.length < 2) continue;
    const x = finiteNumber(location[0]);
    if (x === null || x < 0 || x > L) continue;

    let zone = 'defensive';
    if (x >= 2 * third) {
      zone = 'attacking';
    } else if (x >= third) {
      zone = 'middle';
    }

    if (!playerMap.has(playerId)) {
      playerMap.set(playerId, {
        playerId,
        defensive: 0,
        middle: 0,
        attacking: 0,
        total: 0
      });
    }

    const stats = playerMap.get(playerId);
    stats[zone] += 1;
    stats.total += 1;
  }

  const results = [...playerMap.values()];
  results.sort((a, b) => {
    if (typeof a.playerId === 'number' && typeof b.playerId === 'number') {
      return a.playerId - b.playerId;
    }
    return String(a.playerId).localeCompare(String(b.playerId));
  });

  return results;
}

module.exports = {
  touchThirds
};
