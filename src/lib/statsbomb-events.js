/**
 * Pure aggregation of StatsBomb open-data match events (events/<match_id>.json).
 *
 * Input: an array of event objects, e.g.
 *   { type: { name: 'Shot' }, team: { name: 'A' }, player: { id: 1, name: 'P' },
 *     location: [x, y], shot: { statsbomb_xg: 0.12 } }
 *
 * Output per team and per player:
 *   - xg:            sum of shot.statsbomb_xg over Shot events
 *   - shots:         number of Shot events
 *   - keyPasses:     Pass events with pass.shot_assist === true or pass.goal_assist === true
 *   - throughBalls:  Pass events with pass.through_ball === true
 *   - pressures:     Pressure events, split into { defensive, middle, attacking, unknown }
 *
 * Zone rule (pitch is 120 x 80, StatsBomb coordinates):
 *   StatsBomb stores every event location from the acting team's point of view,
 *   i.e. the team performing the event always attacks towards x = 120. So by default:
 *     defensive third: 0  <= x < 40
 *     middle third:    40 <= x < 80
 *     attacking third: 80 <= x <= 120
 *   If your data is NOT normalised that way (both teams share one frame), pass
 *   options.attacksTowardsZero = ['Team name', ...]: for those teams x is mirrored
 *   (x' = 120 - x) before the zone is chosen.
 *
 * Malformed input handling (never throws on bad events):
 *   - non-array input -> treated as an empty match.
 *   - events that are not objects, or with no type.name -> skipped.
 *   - missing team.name -> grouped under UNKNOWN_TEAM; missing player -> not counted per player.
 *   - missing / non-finite / negative shot.statsbomb_xg -> the shot counts, its xG counts as 0.
 *   - missing pass object or flags -> the pass simply is not a key pass / through ball.
 *   - pressure with missing / non-numeric / off-pitch x -> counted in the "unknown" zone.
 */

const PITCH_LENGTH = 120;
const UNKNOWN_TEAM = '(unknown team)';
const ZONES = ['defensive', 'middle', 'attacking'];

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function typeName(event) {
  return isObject(event.type) && typeof event.type.name === 'string' ? event.type.name : null;
}

function teamName(event) {
  return isObject(event.team) && typeof event.team.name === 'string' && event.team.name
    ? event.team.name
    : UNKNOWN_TEAM;
}

function playerKey(event) {
  if (!isObject(event.player)) return null;
  const { id, name } = event.player;
  if (id === undefined || id === null) return typeof name === 'string' && name ? `name:${name}` : null;
  return `id:${id}`;
}

function finiteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** xG of a shot event; anything missing, non-numeric or negative counts as 0. */
function shotXg(event) {
  const xg = isObject(event.shot) ? finiteNumber(event.shot.statsbomb_xg) : null;
  return xg !== null && xg > 0 ? xg : 0;
}

/**
 * Pitch third for an x coordinate, from the acting team's attacking direction.
 * Returns 'defensive' | 'middle' | 'attacking' | 'unknown'.
 */
function zoneForX(x, attacksTowardsZero = false) {
  const raw = finiteNumber(x);
  if (raw === null || raw < 0 || raw > PITCH_LENGTH) return 'unknown';
  const own = attacksTowardsZero ? PITCH_LENGTH - raw : raw;
  if (own < 40) return 'defensive';
  if (own < 80) return 'middle';
  return 'attacking';
}

function emptyStats() {
  return {
    xg: 0,
    shots: 0,
    keyPasses: 0,
    throughBalls: 0,
    pressures: { defensive: 0, middle: 0, attacking: 0, unknown: 0 }
  };
}

function bucket(map, key, extra) {
  if (!map.has(key)) map.set(key, Object.assign(extra, emptyStats()));
  return map.get(key);
}

function roundXg(stats) {
  stats.xg = Math.round(stats.xg * 1e4) / 1e4;
  return stats;
}

/**
 * Aggregate an array of StatsBomb events.
 * @param {unknown} events
 * @param {{ attacksTowardsZero?: string[] }} [options]
 * @returns {{ teams: object[], players: object[], skipped: number }}
 */
function summarizeEvents(events, options = {}) {
  const flipped = new Set(Array.isArray(options.attacksTowardsZero) ? options.attacksTowardsZero : []);
  const teams = new Map();
  const players = new Map();
  let skipped = 0;

  for (const event of Array.isArray(events) ? events : []) {
    if (!isObject(event) || typeName(event) === null) {
      skipped += 1;
      continue;
    }
    const team = teamName(event);
    const targets = [bucket(teams, team, { team })];
    const pKey = playerKey(event);
    if (pKey !== null) {
      const player = event.player;
      targets.push(
        bucket(players, `${team}|${pKey}`, {
          team,
          playerId: player.id === undefined ? null : player.id,
          player: typeof player.name === 'string' ? player.name : null
        })
      );
    }

    const kind = typeName(event);
    if (kind === 'Shot') {
      const xg = shotXg(event);
      for (const t of targets) {
        t.shots += 1;
        t.xg += xg;
      }
    } else if (kind === 'Pass') {
      const pass = isObject(event.pass) ? event.pass : {};
      const key = pass.shot_assist === true || pass.goal_assist === true;
      const through = pass.through_ball === true;
      for (const t of targets) {
        if (key) t.keyPasses += 1;
        if (through) t.throughBalls += 1;
      }
    } else if (kind === 'Pressure') {
      const x = Array.isArray(event.location) ? event.location[0] : undefined;
      const zone = zoneForX(x, flipped.has(team));
      for (const t of targets) t.pressures[zone] += 1;
    }
  }

  const byTeamThenName = (a, b) => a.team.localeCompare(b.team) || String(a.player).localeCompare(String(b.player));
  return {
    teams: [...teams.values()].map(roundXg).sort(byTeamThenName),
    players: [...players.values()].map(roundXg).sort(byTeamThenName),
    skipped
  };
}

module.exports = {
  PITCH_LENGTH,
  UNKNOWN_TEAM,
  ZONES,
  shotXg,
  zoneForX,
  summarizeEvents
};
