/**
 * Pure aggregation of headed shots and headed goals per player.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 'p1', type: 'Shot', bodyPart: 'Head', outcome: 'Goal' }
 *
 * Output: an array of { playerId, headers, goals } sorted by headers descending,
 * then playerId ascending. Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasPlayerId(value) {
  if (value === undefined || value === null || value === '') return false;
  if (typeof value === 'number' && Number.isNaN(value)) return false;
  return true;
}

function comparePlayerId(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  const sa = String(a);
  const sb = String(b);
  if (sa < sb) return -1;
  if (sa > sb) return 1;
  return 0;
}

/**
 * Count headed shots and headed goals per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, headers: number, goals: number }>}
 */
function headerShotCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Shot' || event.bodyPart !== 'Head') continue;
    if (!hasPlayerId(event.playerId)) continue;

    let entry = counts.get(event.playerId);
    if (!entry) {
      entry = { playerId: event.playerId, headers: 0, goals: 0 };
      counts.set(event.playerId, entry);
    }

    entry.headers += 1;
    if (event.outcome === 'Goal') {
      entry.goals += 1;
    }
  }

  return [...counts.values()].sort((a, b) => {
    if (b.headers !== a.headers) return b.headers - a.headers;
    return comparePlayerId(a.playerId, b.playerId);
  });
}

module.exports = {
  headerShotCounts
};
