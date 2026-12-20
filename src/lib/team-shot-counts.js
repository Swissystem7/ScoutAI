/**
 * Count shots attempted per team from an array of {team, type} events.
 *
 * teamShotCounts(events) counts events with type === 'Shot' and a non-empty
 * team string. Returns [{team, shots}] sorted by shots descending, then
 * team ascending. Non-array input returns []. Inputs are never mutated.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value !== '';
}

function teamShotCounts(events) {
  if (!Array.isArray(events)) return [];
  const counts = new Map();
  for (const event of events) {
    if (
      isObject(event) &&
      event.type === 'Shot' &&
      isNonEmptyString(event.team)
    ) {
      const current = counts.has(event.team) ? counts.get(event.team) : 0;
      counts.set(event.team, current + 1);
    }
  }
  const result = [];
  for (const [team, shots] of counts) {
    result.push({ team, shots });
  }
  result.sort((a, b) => b.shots - a.shots || a.team.localeCompare(b.team));
  return result;
}

module.exports = {
  teamShotCounts
};
