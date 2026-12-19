/**
 * Pure counting and last-minute tracking of Pressure events per player from StatsBomb events.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 10, type: { name: 'Pressure' }, minute: 15 }
 * or
 *   { playerId: 10, type: 'Pressure', minute: 15 }
 *
 * Output:
 *   An array of objects:
 *     { playerId, pressures, lastMinute }
 *   Sorted by pressures descending, then playerId ascending.
 *   Non-array input returns [].
 *
 * Malformed input handling (never throws):
 *   - non-array input -> returns []
 *   - events that are not objects -> ignored
 *   - events without playerId (missing, null, undefined) -> ignored
 *   - events where type is not 'Pressure' (or type.name is not 'Pressure') -> ignored
 *   - minute: missing, non-numeric, or non-finite -> lastMinute remains null for that event if it's the only one, or tracks valid minutes.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function eventTypeName(event) {
  if (typeof event.type === 'string') return event.type;
  if (isObject(event.type) && typeof event.type.name === 'string') return event.type.name;
  return null;
}

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function pressureCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const map = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.playerId === undefined || event.playerId === null) continue;
    const playerId = event.playerId;

    if (eventTypeName(event) !== 'Pressure') continue;

    if (!map.has(playerId)) {
      map.set(playerId, {
        playerId,
        pressures: 0,
        lastMinute: null
      });
    }

    const entry = map.get(playerId);
    entry.pressures += 1;

    const min = finiteNumber(event.minute);
    if (min !== null) {
      if (entry.lastMinute === null || min > entry.lastMinute) {
        entry.lastMinute = min;
      }
    }
  }

  const results = [...map.values()];

  results.sort((a, b) => {
    if (b.pressures !== a.pressures) {
      return b.pressures - a.pressures;
    }
    return a.playerId - b.playerId;
  });

  return results;
}

module.exports = {
  pressureCounts
};
