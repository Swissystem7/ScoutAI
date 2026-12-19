/**
 * Goalkeeper save rate computation module.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function getPlayerId(event) {
  if (!isObject(event)) return null;
  if (event.playerId !== undefined && event.playerId !== null) {
    return event.playerId;
  }
  if (isObject(event.player) && event.player.id !== undefined && event.player.id !== null) {
    return event.player.id;
  }
  return null;
}

function isGoalKeeperEvent(event) {
  if (!isObject(event)) return false;
  const type = event.type;
  if (type === 'Goal Keeper') return true;
  if (isObject(type) && type.name === 'Goal Keeper') return true;
  return false;
}

function getOutcome(event) {
  if (!isObject(event)) return null;
  const outcome = event.outcome;
  if (typeof outcome === 'string') return outcome;
  if (isObject(outcome) && typeof outcome.name === 'string') return outcome.name;

  const gk = event.goal_keeper;
  if (isObject(gk)) {
    const gkOutcome = gk.outcome;
    if (typeof gkOutcome === 'string') return gkOutcome;
    if (isObject(gkOutcome) && typeof gkOutcome.name === 'string') return gkOutcome.name;
  }
  return null;
}

const SAVE_OUTCOMES = new Set(['Saved', 'Saved Twice', 'Shot Saved']);

/**
 * Compute goalkeeper save rates from match events.
 * @param {unknown} events
 * @returns {Array<{ playerId: any, actions: number, saves: number, saveRate: number }>}
 */
function goalkeeperSaves(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const map = new Map();

  for (const event of events) {
    if (!isGoalKeeperEvent(event)) {
      continue;
    }
    const playerId = getPlayerId(event);
    if (playerId === null || playerId === undefined) {
      continue;
    }

    if (!map.has(playerId)) {
      map.set(playerId, { playerId, actions: 0, saves: 0 });
    }

    const entry = map.get(playerId);
    entry.actions += 1;

    const outcome = getOutcome(event);
    if (outcome !== null && SAVE_OUTCOMES.has(outcome)) {
      entry.saves += 1;
    }
  }

  const results = [];
  for (const entry of map.values()) {
    const saveRate = entry.actions === 0 ? 0 : Math.round((entry.saves / entry.actions) * 1000) / 1000;
    results.push({
      playerId: entry.playerId,
      actions: entry.actions,
      saves: entry.saves,
      saveRate
    });
  }

  results.sort((a, b) => {
    if (b.saves !== a.saves) {
      return b.saves - a.saves;
    }
    const idA = a.playerId;
    const idB = b.playerId;
    if (typeof idA === 'number' && typeof idB === 'number') {
      return idA - idB;
    }
    return String(idA).localeCompare(String(idB));
  });

  return results;
}

module.exports = {
  goalkeeperSaves
};
