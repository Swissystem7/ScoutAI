/**
 * Pure computation of shot conversion rate per player from StatsBomb events.
 *
 * Input: an array of event objects, e.g.
 *   { playerId: 10, type: { name: 'Shot' }, shot: { outcome: { name: 'Goal' } } }
 *   or { playerId: 10, type: 'Shot', outcome: 'Goal' }, etc.
 *
 * Output: an array of objects:
 *   { playerId, shots, goals, conversion }
 * sorted by conversion descending then shots descending then playerId ascending.
 *
 * Rules & Malformed input handling:
 *   - Non-array input returns [].
 *   - Events that are not objects, or missing playerId (null, undefined, non-numeric/non-string or empty), are ignored.
 *   - Events where type is not 'Shot' (matching either event.type === 'Shot' or event.type.name === 'Shot') are ignored.
 *   - A goal is a shot whose outcome is 'Goal' (matching event.shot.outcome === 'Goal' or event.shot.outcome.name === 'Goal' or event.outcome === 'Goal').
 *   - conversion = goals / shots rounded to 3 decimals (Math.round(val * 1e3) / 1e3). If shots is 0, conversion is 0.
 *   - If opts.minShots is a positive integer, drop players with fewer shots.
 *   - Pure, deterministic, no randomness or network, inputs not mutated.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function getTypeName(event) {
  if (typeof event.type === 'string') return event.type;
  if (isObject(event.type) && typeof event.type.name === 'string') return event.type.name;
  return null;
}

function getPlayerId(event) {
  if (event.playerId !== undefined && event.playerId !== null && event.playerId !== '') {
    return event.playerId;
  }
  if (isObject(event.player)) {
    if (event.player.id !== undefined && event.player.id !== null && event.player.id !== '') {
      return event.player.id;
    }
  }
  return null;
}

function isGoal(event) {
  if (event.outcome === 'Goal') return true;
  if (isObject(event.shot)) {
    if (event.shot.outcome === 'Goal') return true;
    if (isObject(event.shot.outcome) && event.shot.outcome.name === 'Goal') return true;
  }
  return false;
}

function shotConversion(events, opts = {}) {
  if (!Array.isArray(events)) return [];

  const minShots = isObject(opts) && Number.isInteger(opts.minShots) && opts.minShots > 0 ? opts.minShots : 0;
  const map = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (getTypeName(event) !== 'Shot') continue;
    const pid = getPlayerId(event);
    if (pid === null || pid === undefined) continue;

    if (!map.has(pid)) {
      map.set(pid, { playerId: pid, shots: 0, goals: 0 });
    }
    const stats = map.get(pid);
    stats.shots += 1;
    if (isGoal(event)) {
      stats.goals += 1;
    }
  }

  const results = [];
  for (const stats of map.values()) {
    if (stats.shots < minShots) continue;
    const conversion = stats.shots === 0 ? 0 : Math.round((stats.goals / stats.shots) * 1e3) / 1e3;
    results.push({
      playerId: stats.playerId,
      shots: stats.shots,
      goals: stats.goals,
      conversion
    });
  }

  results.sort((a, b) => {
    if (b.conversion !== a.conversion) {
      return b.conversion - a.conversion;
    }
    if (b.shots !== a.shots) {
      return b.shots - a.shots;
    }
    // playerId ascending (handle numbers or strings safely)
    if (a.playerId < b.playerId) return -1;
    if (a.playerId > b.playerId) return 1;
    return 0;
  });

  return results;
}

module.exports = {
  shotConversion
};
