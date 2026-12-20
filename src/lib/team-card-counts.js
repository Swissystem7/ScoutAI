/**
 * Pure aggregation of yellow and red cards per team.
 *
 * Input: an array of event objects, e.g.
 *   { team: 'Team A', card: 'Yellow Card' }
 *   or { team: { name: 'Team A' }, card: 'Red Card' }
 *
 * Output: `[{ team, yellow, red }]` sorted by `team` ascending.
 * `'Second Yellow'` and `'Red Card'` count toward `red`.
 * Non-array input returns `[]`.
 */

const YELLOW_CARD = 'Yellow Card';
const SECOND_YELLOW = 'Second Yellow';
const RED_CARD = 'Red Card';

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function getTeamName(event) {
  if (!isObject(event)) return null;
  const team = event.team;
  if (typeof team === 'string' && team.trim().length > 0) {
    return team;
  }
  if (isObject(team) && typeof team.name === 'string' && team.name.trim().length > 0) {
    return team.name;
  }
  return null;
}

/**
 * Count yellow and red cards per team.
 * @param {unknown} events
 * @returns {Array<{ team: string, yellow: number, red: number }>}
 */
function teamCardCounts(events) {
  if (!Array.isArray(events)) return [];

  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    const team = getTeamName(event);
    if (!team) continue;

    const card = event.card;
    const isYellow = card === YELLOW_CARD;
    const isRed = card === SECOND_YELLOW || card === RED_CARD;
    if (!isYellow && !isRed) continue;

    let entry = counts.get(team);
    if (!entry) {
      entry = { team, yellow: 0, red: 0 };
      counts.set(team, entry);
    }

    if (isYellow) entry.yellow += 1;
    if (isRed) entry.red += 1;
  }

  return [...counts.values()].sort((a, b) => a.team.localeCompare(b.team));
}

module.exports = {
  YELLOW_CARD,
  SECOND_YELLOW,
  RED_CARD,
  teamCardCounts
};
