/**
 * Foul balance calculation per player from match events.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 10, type: 'Foul Committed' } or { playerId: 10, type: { name: 'Foul Committed' } }
 *
 * Rules:
 *   - Events with no playerId are ignored.
 *   - Count type === 'Foul Committed' as committed and type === 'Foul Won' as won per player.
 *     (Supports both string event.type and object event.type.name).
 *   - balance = won - committed.
 *   - Sorted by balance descending, then playerId ascending.
 *   - Non-array input returns [].
 *   - Pure, deterministic, no randomness or network.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function getEventType(event) {
  if (!isObject(event)) return null;
  if (typeof event.type === 'string') return event.type;
  if (isObject(event.type) && typeof event.type.name === 'string') return event.type.name;
  return null;
}

function foulBalance(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const map = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    const playerId = event.playerId;
    if (playerId === undefined || playerId === null) continue;

    const type = getEventType(event);
    if (type !== 'Foul Committed' && type !== 'Foul Won') continue;

    if (!map.has(playerId)) {
      map.set(playerId, { playerId, committed: 0, won: 0, balance: 0 });
    }

    const stats = map.get(playerId);
    if (type === 'Foul Committed') {
      stats.committed += 1;
    } else if (type === 'Foul Won') {
      stats.won += 1;
    }
  }

  const results = [];
  for (const stats of map.values()) {
    stats.balance = stats.won - stats.committed;
    results.push(stats);
  }

  results.sort((a, b) => {
    if (b.balance !== a.balance) {
      return b.balance - a.balance;
    }
    // playerId ascending (handles numbers, strings, etc.)
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return results;
}

module.exports = {
  foulBalance
};
