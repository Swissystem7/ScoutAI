/**
 * Pure profiling of footed shots (left and right foot) per player.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 'p1', type: 'Shot', bodyPart: 'Right Foot' }
 *
 * Output: an array of { playerId, leftFoot, rightFoot, total } sorted by total descending,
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
 * Profile footed shots (left and right foot) per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, leftFoot: number, rightFoot: number, total: number }>}
 */
function shotFootProfile(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Shot') continue;
    if (event.bodyPart !== 'Left Foot' && event.bodyPart !== 'Right Foot') continue;
    if (!hasPlayerId(event.playerId)) continue;

    let entry = counts.get(event.playerId);
    if (!entry) {
      entry = { playerId: event.playerId, leftFoot: 0, rightFoot: 0, total: 0 };
      counts.set(event.playerId, entry);
    }

    if (event.bodyPart === 'Left Foot') {
      entry.leftFoot += 1;
    } else if (event.bodyPart === 'Right Foot') {
      entry.rightFoot += 1;
    }
    entry.total = entry.leftFoot + entry.rightFoot;
  }

  return [...counts.values()].sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    return comparePlayerId(a.playerId, b.playerId);
  });
}

module.exports = {
  shotFootProfile
};
