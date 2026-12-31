/**
 * Counting assists per team.
 *
 * teamAssistCounts(events) counts events with type === 'Pass',
 * assist === true and a non-empty team. It returns an array of
 * { team, assists } sorted by assists descending, then team
 * ascending. Non-array input returns an empty array.
 * Inputs are never mutated.
 */

function teamAssistCounts(events) {
  if (!Array.isArray(events)) return [];
  const counts = new Map();
  for (const event of events) {
    if (event === null || typeof event !== 'object') continue;
    if (event.type !== 'Pass') continue;
    if (event.assist !== true) continue;
    if (typeof event.team !== 'string' || event.team === '') continue;
    counts.set(event.team, (counts.get(event.team) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([team, assists]) => ({ team, assists }))
    .sort((a, b) => b.assists - a.assists || a.team.localeCompare(b.team));
}

module.exports = {
  teamAssistCounts
};
