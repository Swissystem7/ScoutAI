/**
 * Pure aggregation of fouls won (and penalties won) per player.
 *
 * Input: an array of event objects `{ playerId, type, penalty }`.
 * Only events with `type === 'Foul Won'` and a valid `playerId` are counted.
 * `penaltiesWon` counts events where `penalty === true`.
 *
 * Output: array of `{ playerId, foulsWon, penaltiesWon }` sorted by
 * `foulsWon` descending, then `playerId` ascending.
 * Non-array input returns `[]`.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function hasValidPlayerId(playerId) {
  if (playerId === undefined || playerId === null || playerId === '') {
    return false;
  }
  if (typeof playerId === 'number' && Number.isNaN(playerId)) {
    return false;
  }
  return true;
}

function comparePlayerId(a, b) {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }
  return String(a).localeCompare(String(b));
}

/**
 * Count fouls won and penalties won per player.
 * @param {unknown} events
 * @returns {Array<{ playerId: string | number, foulsWon: number, penaltiesWon: number }>}
 */
function foulWonCounts(events) {
  if (!Array.isArray(events)) {
    return [];
  }

  const byPlayer = new Map();

  for (const event of events) {
    if (!isObject(event) || event.type !== 'Foul Won' || !hasValidPlayerId(event.playerId)) {
      continue;
    }

    const { playerId } = event;
    let entry = byPlayer.get(playerId);
    if (!entry) {
      entry = { playerId, foulsWon: 0, penaltiesWon: 0 };
      byPlayer.set(playerId, entry);
    }

    entry.foulsWon += 1;
    if (event.penalty === true) {
      entry.penaltiesWon += 1;
    }
  }

  return [...byPlayer.values()].sort((a, b) => b.foulsWon - a.foulsWon || comparePlayerId(a.playerId, b.playerId));
}

module.exports = {
  foulWonCounts
};
