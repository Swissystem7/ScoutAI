/**
 * Pure aggregation of shot counts by body part per player.
 *
 * Input: an array of event objects: { playerId, type, bodyPart }.
 * Only events with type === 'Shot' and a valid playerId are counted.
 *
 * Body part mapping:
 *   - 'Right Foot' -> rightFoot
 *   - 'Left Foot'  -> leftFoot
 *   - 'Head'       -> head
 *   - anything else or missing -> other
 *
 * Output: [{ playerId, rightFoot, leftFoot, head, other, total }]
 * sorted by total descending, then playerId ascending.
 * Non-array input returns [].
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

function bodyPartKey(bodyPart) {
  if (bodyPart === 'Right Foot') return 'rightFoot';
  if (bodyPart === 'Left Foot') return 'leftFoot';
  if (bodyPart === 'Head') return 'head';
  return 'other';
}

/**
 * Count shots by body part for each player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, rightFoot: number, leftFoot: number, head: number, other: number, total: number }>}
 */
function shotBodyPartCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event) || event.type !== 'Shot' || !hasPlayerId(event.playerId)) {
      continue;
    }

    const { playerId } = event;
    let entry = counts.get(playerId);
    if (!entry) {
      entry = {
        playerId,
        rightFoot: 0,
        leftFoot: 0,
        head: 0,
        other: 0,
        total: 0
      };
      counts.set(playerId, entry);
    }

    entry[bodyPartKey(event.bodyPart)] += 1;
    entry.total += 1;
  }

  return [...counts.values()].sort((a, b) => b.total - a.total || comparePlayerId(a.playerId, b.playerId));
}

module.exports = {
  shotBodyPartCounts
};
