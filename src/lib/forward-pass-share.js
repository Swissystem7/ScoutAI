/**
 * Computing the share of forward passes per player.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 1, type: 'Pass', start: [x1, y1], end: [x2, y2] }
 *
 * Output:
 *   An array of objects:
 *     { playerId, passes, forward, forwardShare }
 *   where:
 *     - playerId: player identifier (sorted ascending)
 *     - passes: total number of valid passes by the player (type === 'Pass' with valid coordinates)
 *     - forward: number of forward passes (end[0] > start[0])
 *     - forwardShare: ratio of forward passes to total valid passes, rounded to 3 decimals (0 if passes === 0)
 *
 * Malformed input / robustness:
 *   - non-array input returns []
 *   - events that are not objects, missing/invalid playerId, non-'Pass' type, or invalid coordinates are ignored.
 *   - valid coordinates: start and end are arrays of 2 finite numbers.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isValidCoordinate(coord) {
  return (
    Array.isArray(coord) &&
    coord.length === 2 &&
    typeof coord[0] === 'number' &&
    Number.isFinite(coord[0]) &&
    typeof coord[1] === 'number' &&
    Number.isFinite(coord[1])
  );
}

function forwardPassShare(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const map = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (event.type !== 'Pass') continue;
    if (event.playerId === undefined || event.playerId === null) continue;
    // playerId can be number or string or whatever, but let's check it's present.
    const playerId = event.playerId;

    if (!isValidCoordinate(event.start) || !isValidCoordinate(event.end)) {
      continue;
    }

    if (!map.has(playerId)) {
      map.set(playerId, { playerId, passes: 0, forward: 0 });
    }

    const record = map.get(playerId);
    record.passes += 1;
    if (event.end[0] > event.start[0]) {
      record.forward += 1;
    }
  }

  const results = [];
  for (const record of map.values()) {
    const forwardShare = record.passes === 0 ? 0 : Math.round((record.forward / record.passes) * 1000) / 1000;
    results.push({
      playerId: record.playerId,
      passes: record.passes,
      forward: record.forward,
      forwardShare
    });
  }

  // Sort by playerId ascending.
  // Since playerId could be numbers or strings, standard comparator or safe comparison:
  results.sort((a, b) => {
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return results;
}

module.exports = {
  forwardPassShare
};
