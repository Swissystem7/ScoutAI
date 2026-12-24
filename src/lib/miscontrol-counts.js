/**
 * Counting miscontrols per player from StatsBomb events.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function miscontrolCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const countsMap = new Map();

  for (const event of events) {
    if (!isObject(event)) {
      continue;
    }
    const typeName = isObject(event.type) && typeof event.type.name === 'string' ? event.type.name : null;
    if (typeName !== 'Miscontrol') {
      continue;
    }
    const playerId = event.playerId;
    if (playerId === undefined || playerId === null) {
      continue;
    }

    const current = countsMap.get(playerId) || 0;
    countsMap.set(playerId, current + 1);
  }

  const result = [];
  for (const [playerId, miscontrols] of countsMap.entries()) {
    result.push({ playerId, miscontrols });
  }

  result.sort((a, b) => {
    if (b.miscontrols !== a.miscontrols) {
      return b.miscontrols - a.miscontrols;
    }
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return result;
}

module.exports = {
  miscontrolCounts
};
