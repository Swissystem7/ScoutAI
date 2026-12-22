/**
 * Pure aggregation of fouls committed and penalties conceded per player.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 'p1', type: 'Foul Committed', penalty: true }
 *
 * Output: array of { playerId, fouls, penaltiesConceded }, sorted by
 *   fouls descending then playerId ascending.
 *
 * Malformed input handling (never throws on bad events):
 *   - non-array input -> returns [].
 *   - non-object events, events with type !== 'Foul Committed', or events
 *     without a playerId (undefined, null, or empty string) -> ignored.
 *   - penaltiesConceded counts only strict boolean penalty === true.
 */

const FOUL_COMMITTED_TYPE = 'Foul Committed';

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasPlayerId(playerId) {
  if (playerId === undefined || playerId === null) return false;
  if (typeof playerId === 'string' && playerId.trim() === '') return false;
  return true;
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
 * Count fouls committed and penalties conceded per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, fouls: number, penaltiesConceded: number }>}
 */
function foulCommittedCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== FOUL_COMMITTED_TYPE) continue;
    if (!hasPlayerId(event.playerId)) continue;

    let entry = counts.get(event.playerId);
    if (!entry) {
      entry = { playerId: event.playerId, fouls: 0, penaltiesConceded: 0 };
      counts.set(event.playerId, entry);
    }

    entry.fouls += 1;
    if (event.penalty === true) {
      entry.penaltiesConceded += 1;
    }
  }

  return [...counts.values()].sort((a, b) => b.fouls - a.fouls || comparePlayerId(a.playerId, b.playerId));
}

module.exports = {
  foulCommittedCounts
};
