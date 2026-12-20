/**
 * Pure aggregation of headed shots per team from StatsBomb events.
 *
 * Input: an array of event objects, e.g.
 *   { type: { name: 'Shot' }, team: { name: 'A' }, shot: { body_part: { name: 'Head' } } }
 *   or simpler properties depending on event schema.
 *
 * Output:
 *   - Array of objects: [{ team, headers }, ...] sorted by headers descending, then team ascending.
 *
 * Malformed input handling:
 *   - non-array input -> returns []
 *   - events that are not objects, or missing type/team/body part -> skipped.
 */

const UNKNOWN_TEAM = '(unknown team)';

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function typeName(event) {
  if (typeof event.type === 'string') return event.type;
  return isObject(event.type) && typeof event.type.name === 'string' ? event.type.name : null;
}

function teamName(event) {
  if (typeof event.team === 'string' && event.team) return event.team;
  return isObject(event.team) && typeof event.team.name === 'string' && event.team.name
    ? event.team.name
    : null;
}

function bodyPartName(event) {
  if (typeof event.bodyPart === 'string') return event.bodyPart;
  if (isObject(event.shot)) {
    if (typeof event.shot.body_part === 'string') return event.shot.body_part;
    if (isObject(event.shot.body_part) && typeof event.shot.body_part.name === 'string') {
      return event.shot.body_part.name;
    }
  }
  return null;
}

function teamHeaderCounts(events) {
  if (!Array.isArray(events)) return [];
  const counts = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    const team = teamName(event);
    if (!team) continue;

    const kind = typeName(event);
    if (kind !== 'Shot') continue;

    const bp = bodyPartName(event);
    if (bp !== 'Head') continue;

    counts.set(team, (counts.get(team) || 0) + 1);
  }

  const result = [];
  for (const [team, headers] of counts.entries()) {
    result.push({ team, headers });
  }

  result.sort((a, b) => {
    if (b.headers !== a.headers) {
      return b.headers - a.headers;
    }
    return a.team.localeCompare(b.team);
  });

  return result;
}

module.exports = {
  teamHeaderCounts
};
