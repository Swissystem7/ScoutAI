/**
 * Pure aggregation of completed and incomplete passes per player.
 *
 * Input: an array of event objects:
 *   { playerId, type, outcome }
 *
 * Rules:
 *   - Only events with type === 'Pass' and a valid playerId are counted.
 *   - A pass is complete when outcome is null, undefined, empty string (''), or 'Complete'.
 *   - Any other non-empty outcome counts as incomplete.
 *   - Output is [{ playerId, complete, incomplete, total }] sorted by
 *     total descending, then playerId ascending.
 *   - Non-array input returns [].
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasPlayerId(value) {
  if (value === undefined || value === null || value === '') return false;
  if (typeof value === 'number' && Number.isNaN(value)) return false;
  return true;
}

function isCompleteOutcome(outcome) {
  if (outcome === null || outcome === undefined || outcome === '') return true;
  if (outcome === 'Complete') return true;
  return false;
}

function comparePlayerId(a, b) {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  const sa = String(a);
  const sb = String(b);
  if (sa < sb) return -1;
  if (sa > sb) return 1;
  return 0;
}

/**
 * Count completed and incomplete passes per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, complete: number, incomplete: number, total: number }>}
 */
function passOutcomeCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const byPlayer = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Pass') continue;
    if (!hasPlayerId(event.playerId)) continue;

    let entry = byPlayer.get(event.playerId);
    if (!entry) {
      entry = { playerId: event.playerId, complete: 0, incomplete: 0, total: 0 };
      byPlayer.set(event.playerId, entry);
    }

    entry.total += 1;
    if (isCompleteOutcome(event.outcome)) {
      entry.complete += 1;
    } else {
      entry.incomplete += 1;
    }
  }

  return [...byPlayer.values()].sort((a, b) => {
    if (b.total !== a.total) {
      return b.total - a.total;
    }
    return comparePlayerId(a.playerId, b.playerId);
  });
}

module.exports = {
  passOutcomeCounts
};
