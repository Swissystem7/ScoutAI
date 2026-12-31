/**
 * Compute average shot distance from goal per player from match events.
 */

const DEFAULT_GOAL = [120, 40];

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function isValidPlayerId(id) {
  if (id === undefined || id === null) return false;
  if (typeof id === 'number') return Number.isFinite(id);
  if (typeof id === 'string') return id.trim() !== '';
  return false;
}

function isValidLocation(loc) {
  if (!Array.isArray(loc) || loc.length !== 2) return false;
  const x = finiteNumber(loc[0]);
  const y = finiteNumber(loc[1]);
  return x !== null && y !== null;
}

function parseGoal(goal) {
  if (!Array.isArray(goal) || goal.length !== 2) return DEFAULT_GOAL;
  const x = finiteNumber(goal[0]);
  const y = finiteNumber(goal[1]);
  return x !== null && y !== null ? [x, y] : DEFAULT_GOAL;
}

function isShot(event) {
  if (!isObject(event)) return false;
  if (event.type === 'Shot') return true;
  if (isObject(event.type) && event.type.name === 'Shot') return true;
  return false;
}

function comparePlayerIds(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

/**
 * Compute average shot distance from goal per player.
 * @param {unknown} events
 * @param {number[]} [goal]
 * @returns {Array<{ playerId: number|string, shots: number, averageDistance: number }>}
 */
function shotDistanceAverage(events, goal) {
  if (!Array.isArray(events)) return [];
  const targetGoal = parseGoal(goal);
  const [gx, gy] = targetGoal;
  const playerMap = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (!isShot(event)) continue;
    if (!isValidPlayerId(event.playerId)) continue;
    if (!isValidLocation(event.location)) continue;

    const playerId = event.playerId;
    const [x, y] = event.location;
    const distance = Math.sqrt((x - gx) ** 2 + (y - gy) ** 2);

    if (!playerMap.has(playerId)) {
      playerMap.set(playerId, { playerId, shots: 0, totalDistance: 0 });
    }
    const record = playerMap.get(playerId);
    record.shots += 1;
    record.totalDistance += distance;
  }

  const results = [];
  for (const record of playerMap.values()) {
    const averageDistance = Math.round((record.totalDistance / record.shots) * 100) / 100;
    results.push({
      playerId: record.playerId,
      shots: record.shots,
      averageDistance
    });
  }

  results.sort((a, b) => comparePlayerIds(a.playerId, b.playerId));
  return results;
}

module.exports = {
  DEFAULT_GOAL,
  shotDistanceAverage
};
