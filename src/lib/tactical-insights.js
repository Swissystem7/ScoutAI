/**
 * Tactical insights rules layer for players.
 *
 * Rules live in data/tactical_insights.json as { version, rules: [...] }.
 * Each rule is { id, priority, conditions, message }, where every condition
 * is { field, operator, value } and the message may use {field} placeholders.
 *
 * Safety and purity:
 *   - conditions are matched by a fixed switch over the allowed operators,
 *     with a closed whitelist of player fields; nothing is run as code.
 *   - buildInsights never throws on bad player or rule input, ignores
 *     invalid rules, returns at most MAX_INSIGHTS items, and does not
 *     mutate the player or the rules it is given.
 *   - missing, null or non-numeric player fields make a condition false.
 *   - loadRules reads the shipped JSON file and throws a clear error when
 *     the file is unreadable, is not valid JSON, or fails validation.
 */

const fs = require('node:fs');
const path = require('node:path');

const ALLOWED_FIELDS = Object.freeze([
  'position',
  'minutes',
  'goals',
  'assists',
  'shots',
  'passAccuracy',
  'turnovers',
  'tackles',
  'interceptions',
  'distanceKm'
]);
const ALLOWED_OPERATORS = Object.freeze(['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'in']);
const MAX_INSIGHTS = 3;
const RULES_PATH = path.join(__dirname, '..', '..', 'data', 'tactical_insights.json');

const FIELD_SET = new Set(ALLOWED_FIELDS);
const OPERATOR_SET = new Set(ALLOWED_OPERATORS);
const NUMERIC_OPERATORS = new Set(['gt', 'gte', 'lt', 'lte']);

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function isScalar(value) {
  return typeof value === 'string' || typeof value === 'boolean' || isFiniteNumber(value);
}

function placeholdersOf(message) {
  const found = [];
  const pattern = /\{([A-Za-z][A-Za-z0-9]*)\}/g;
  let match = pattern.exec(message);
  while (match !== null) {
    found.push(match[1]);
    match = pattern.exec(message);
  }
  return found;
}

function conditionError(condition) {
  if (!isRecord(condition)) return 'condition must be an object';
  if (!FIELD_SET.has(condition.field)) return `field "${String(condition.field)}" is not in the allowed whitelist`;
  if (!OPERATOR_SET.has(condition.operator)) return `operator "${String(condition.operator)}" is not allowed`;
  if (!Object.prototype.hasOwnProperty.call(condition, 'value')) return 'condition is missing a value';
  if (condition.operator === 'in') {
    const list = condition.value;
    if (!Array.isArray(list) || list.length === 0 || !list.every(isScalar)) {
      return 'operator "in" needs a non-empty array of string, number or boolean values';
    }
    return null;
  }
  if (NUMERIC_OPERATORS.has(condition.operator) && !isFiniteNumber(condition.value)) {
    return `operator "${condition.operator}" needs a finite number value`;
  }
  if (!isScalar(condition.value)) return 'condition value must be a string, number or boolean';
  return null;
}

function ruleError(rule) {
  if (!isRecord(rule)) return 'rule must be an object';
  if (typeof rule.id !== 'string' || rule.id.length === 0) return 'rule id must be a non-empty string';
  if (!isFiniteNumber(rule.priority)) return `rule "${rule.id}" priority must be a finite number`;
  if (!Array.isArray(rule.conditions) || rule.conditions.length === 0) {
    return `rule "${rule.id}" conditions must be a non-empty array`;
  }
  for (const condition of rule.conditions) {
    const problem = conditionError(condition);
    if (problem !== null) return `rule "${rule.id}": ${problem}`;
  }
  if (typeof rule.message !== 'string' || rule.message.length === 0) {
    return `rule "${rule.id}" message must be a non-empty string`;
  }
  for (const name of placeholdersOf(rule.message)) {
    if (!FIELD_SET.has(name)) return `rule "${rule.id}" message placeholder {${name}} is not in the allowed whitelist`;
  }
  return null;
}

function isValidRule(rule) {
  return ruleError(rule) === null;
}

function rulesFrom(input) {
  if (Array.isArray(input)) return input;
  if (isRecord(input) && Array.isArray(input.rules)) return input.rules;
  return [];
}

function comparable(actual, expected) {
  if (typeof actual !== typeof expected) return false;
  return typeof actual !== 'number' || (Number.isFinite(actual) && Number.isFinite(expected));
}

function conditionMatches(player, condition) {
  const actual = player[condition.field];
  if (actual === undefined || actual === null) return false;
  const expected = condition.value;
  switch (condition.operator) {
    case 'eq':
      return comparable(actual, expected) && actual === expected;
    case 'ne':
      return comparable(actual, expected) && actual !== expected;
    case 'gt':
      return isFiniteNumber(actual) && isFiniteNumber(expected) && actual > expected;
    case 'gte':
      return isFiniteNumber(actual) && isFiniteNumber(expected) && actual >= expected;
    case 'lt':
      return isFiniteNumber(actual) && isFiniteNumber(expected) && actual < expected;
    case 'lte':
      return isFiniteNumber(actual) && isFiniteNumber(expected) && actual <= expected;
    case 'in':
      if (typeof actual === 'number' && !Number.isFinite(actual)) return false;
      return Array.isArray(expected) && expected.includes(actual);
    default:
      return false;
  }
}

function renderMessage(message, player) {
  return message.replace(/\{([A-Za-z][A-Za-z0-9]*)\}/g, (whole, name) => {
    if (!FIELD_SET.has(name)) return whole;
    const value = player[name];
    return value === undefined || value === null ? whole : String(value);
  });
}

function byPriorityThenId(a, b) {
  if (a.priority !== b.priority) return a.priority - b.priority;
  if (a.id < b.id) return -1;
  if (a.id > b.id) return 1;
  return 0;
}

/**
 * Build at most MAX_INSIGHTS insights for one player.
 * @param {unknown} player player stats keyed by whitelisted field names
 * @param {unknown} rules rules array, or a { rules: [...] } document
 * @returns {{ ruleId: string, message: string }[]}
 */
function buildInsights(player, rules) {
  if (!isRecord(player)) return [];
  const valid = rulesFrom(rules).filter(isValidRule);
  valid.sort(byPriorityThenId);
  const insights = [];
  for (const rule of valid) {
    if (insights.length >= MAX_INSIGHTS) break;
    if (rule.conditions.every((condition) => conditionMatches(player, condition))) {
      insights.push({ ruleId: rule.id, message: renderMessage(rule.message, player) });
    }
  }
  return insights;
}

/**
 * Read and validate the tactical insights rules file.
 * @param {string} [filePath] defaults to data/tactical_insights.json
 * @returns {object[]} the validated rules array
 */
function loadRules(filePath = RULES_PATH) {
  let raw;
  try {
    raw = fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    throw new Error(`Unable to read tactical insights rules from ${filePath}: ${error.message}`);
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Tactical insights rules in ${filePath} are not valid JSON: ${error.message}`);
  }
  if (!isRecord(parsed) || !Array.isArray(parsed.rules)) {
    throw new Error('Tactical insights rules file must be an object with a rules array');
  }
  if (parsed.version !== undefined && !isFiniteNumber(parsed.version)) {
    throw new Error('Tactical insights rules version must be a finite number');
  }
  parsed.rules.forEach((rule, index) => {
    const problem = ruleError(rule);
    if (problem !== null) throw new Error(`Invalid tactical insight rule at index ${index}: ${problem}`);
  });
  return parsed.rules;
}

module.exports = {
  ALLOWED_FIELDS,
  ALLOWED_OPERATORS,
  MAX_INSIGHTS,
  RULES_PATH,
  buildInsights,
  isValidRule,
  loadRules
};
