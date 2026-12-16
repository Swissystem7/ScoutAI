/**
 * Pure aggregation of pass networks from StatsBomb match events.
 */

function isObject(value) {
  return value !== null && typeof value === 'object';
}

function teamName(event) {
  return isObject(event.team) && typeof event.team.name === 'string' && event.team.name
    ? event.team.name
    : '(unknown team)';
}

function buildPassNetwork(events, opts = {}) {
  const emptyResult = { edges: [], nodes: [] };
  if (!isObject(opts) || typeof opts.team !== 'string' || !opts.team) {
    return emptyResult;
  }
  if (!Array.isArray(events)) {
    return emptyResult;
  }

  const targetTeam = opts.team;
  const edgeMap = new Map();
  const nodeMap = new Map();

  for (const event of events) {
    if (!isObject(event)) continue;
    if (!isObject(event.type) || event.type.name !== 'Pass') continue;
    if (teamName(event) !== targetTeam) continue;

    const pass = isObject(event.pass) ? event.pass : {};
    if (pass.outcome !== undefined && pass.outcome !== null) {
      continue;
    }

    if (!isObject(event.player)) continue;
    const passer = event.player;
    if (passer.id === undefined || passer.id === null) continue;
    const fromId = passer.id;
    const fromName = typeof passer.name === 'string' ? passer.name : null;

    if (!isObject(pass.recipient)) continue;
    const recipient = pass.recipient;
    if (recipient.id === undefined || recipient.id === null) continue;
    const toId = recipient.id;
    const toName = typeof recipient.name === 'string' ? recipient.name : null;

    if (fromId === toId) {
      continue;
    }

    if (!nodeMap.has(fromId)) {
      nodeMap.set(fromId, { id: fromId, name: fromName, passes: 0, received: 0 });
    } else if (fromName && !nodeMap.get(fromId).name) {
      nodeMap.get(fromId).name = fromName;
    }
    nodeMap.get(fromId).passes += 1;

    if (!nodeMap.has(toId)) {
      nodeMap.set(toId, { id: toId, name: toName, passes: 0, received: 0 });
    } else if (toName && !nodeMap.get(toId).name) {
      nodeMap.get(toId).name = toName;
    }
    nodeMap.get(toId).received += 1;

    const edgeKey = `${fromId}→${toId}`;
    if (!edgeMap.has(edgeKey)) {
      edgeMap.set(edgeKey, { from: fromId, to: toId, count: 0 });
    }
    edgeMap.get(edgeKey).count += 1;
  }

  const edges = [...edgeMap.values()].sort((a, b) => {
    if (b.count !== a.count) {
      return b.count - a.count;
    }
    if (a.from < b.from) return -1;
    if (a.from > b.from) return 1;
    if (a.to < b.to) return -1;
    if (a.to > b.to) return 1;
    return 0;
  });

  const nodes = [...nodeMap.values()].sort((a, b) => {
    if (a.id < b.id) return -1;
    if (a.id > b.id) return 1;
    return 0;
  });

  return { edges, nodes };
}

function topConnections(network, n) {
  if (!isObject(network) || !Array.isArray(network.edges)) {
    return [];
  }
  const limit = typeof n === 'number' && Number.isFinite(n) && n >= 0 ? n : 3;
  return network.edges.slice(0, limit);
}

function mostInvolved(network) {
  if (!isObject(network) || !Array.isArray(network.nodes) || network.nodes.length === 0) {
    return null;
  }

  let bestNode = null;
  let maxScore = -1;

  for (const node of network.nodes) {
    const score = (node.passes || 0) + (node.received || 0);
    if (score > maxScore || (score === maxScore && (bestNode === null || node.id < bestNode.id))) {
      maxScore = score;
      bestNode = node;
    }
  }

  return bestNode ? bestNode.id : null;
}

module.exports = {
  buildPassNetwork,
  topConnections,
  mostInvolved
};
