const assert = require('node:assert/strict');
const test = require('node:test');
const passNet = require('../src/lib/pass-network.js');

test('completed vs incomplete passes: passes without outcome are completed, with outcome skipped', () => {
  const events = [
    {
      type: { name: 'Pass' },
      team: { name: 'Team A' },
      player: { id: 1, name: 'Alice' },
      pass: { recipient: { id: 2, name: 'Bob' } }
    },
    {
      type: { name: 'Pass' },
      team: { name: 'Team A' },
      player: { id: 1, name: 'Alice' },
      pass: { recipient: { id: 3, name: 'Charlie' }, outcome: { name: 'Incomplete' } }
    }
  ];
  const network = passNet.buildPassNetwork(events, { team: 'Team A' });
  assert.equal(network.edges.length, 1);
  assert.deepEqual(network.edges[0], { from: 1, to: 2, count: 1 });
  assert.equal(network.nodes.length, 2);
});

test('self-passes ignored: passes from player to themselves are ignored', () => {
  const events = [
    {
      type: { name: 'Pass' },
      team: { name: 'Team A' },
      player: { id: 1, name: 'Alice' },
      pass: { recipient: { id: 1, name: 'Alice' } }
    },
    {
      type: { name: 'Pass' },
      team: { name: 'Team A' },
      player: { id: 1, name: 'Alice' },
      pass: { recipient: { id: 2, name: 'Bob' } }
    }
  ];
  const network = passNet.buildPassNetwork(events, { team: 'Team A' });
  assert.equal(network.edges.length, 1);
  assert.equal(network.edges[0].from, 1);
  assert.equal(network.edges[0].to, 2);
});

test('team filtering: events are filtered by opts.team', () => {
  const events = [
    {
      type: { name: 'Pass' },
      team: { name: 'Team A' },
      player: { id: 1, name: 'Alice' },
      pass: { recipient: { id: 2, name: 'Bob' } }
    },
    {
      type: { name: 'Pass' },
      team: { name: 'Team B' },
      player: { id: 3, name: 'Dave' },
      pass: { recipient: { id: 4, name: 'Eve' } }
    }
  ];
  const networkA = passNet.buildPassNetwork(events, { team: 'Team A' });
  assert.equal(networkA.edges.length, 1);
  assert.equal(networkA.edges[0].from, 1);

  const emptyWithoutTeam = passNet.buildPassNetwork(events, {});
  assert.deepEqual(emptyWithoutTeam, { edges: [], nodes: [] });
});

test('edge sorting and tie-break: sorted by count desc then from then to', () => {
  const events = [
    { type: { name: 'Pass' }, team: { name: 'A' }, player: { id: 2 }, pass: { recipient: { id: 3 } } },
    { type: { name: 'Pass' }, team: { name: 'A' }, player: { id: 2 }, pass: { recipient: { id: 3 } } },
    { type: { name: 'Pass' }, team: { name: 'A' }, player: { id: 1 }, pass: { recipient: { id: 2 } } },
    { type: { name: 'Pass' }, team: { name: 'A' }, player: { id: 1 }, pass: { recipient: { id: 3 } } }
  ];
  const network = passNet.buildPassNetwork(events, { team: 'A' });
  assert.deepEqual(network.edges, [
    { from: 2, to: 3, count: 2 },
    { from: 1, to: 2, count: 1 },
    { from: 1, to: 3, count: 1 }
  ]);
});

test('node counts: nodes track passes and received correctly', () => {
  const events = [
    {
      type: { name: 'Pass' },
      team: { name: 'A' },
      player: { id: 1, name: 'P1' },
      pass: { recipient: { id: 2, name: 'P2' } }
    },
    {
      type: { name: 'Pass' },
      team: { name: 'A' },
      player: { id: 1, name: 'P1' },
      pass: { recipient: { id: 2, name: 'P2' } }
    },
    {
      type: { name: 'Pass' },
      team: { name: 'A' },
      player: { id: 2, name: 'P2' },
      pass: { recipient: { id: 1, name: 'P1' } }
    }
  ];
  const network = passNet.buildPassNetwork(events, { team: 'A' });
  assert.deepEqual(network.nodes, [
    { id: 1, name: 'P1', passes: 2, received: 1 },
    { id: 2, name: 'P2', passes: 1, received: 2 }
  ]);
});

test('missing recipient: passes without recipient or recipient id are skipped', () => {
  const events = [
    { type: { name: 'Pass' }, team: { name: 'A' }, player: { id: 1 }, pass: {} },
    { type: { name: 'Pass' }, team: { name: 'A' }, player: { id: 1 }, pass: { recipient: { name: 'No ID' } } },
    { type: { name: 'Pass' }, team: { name: 'A' }, player: { id: 1 }, pass: { recipient: { id: 2 } } }
  ];
  const network = passNet.buildPassNetwork(events, { team: 'A' });
  assert.equal(network.edges.length, 1);
  assert.equal(network.edges[0].to, 2);
});

test('topConnections defaults: defaults to top 3 edges, handles invalid n or network', () => {
  const network = {
    edges: [
      { from: 1, to: 2, count: 5 },
      { from: 2, to: 3, count: 4 },
      { from: 3, to: 4, count: 3 },
      { from: 4, to: 5, count: 2 }
    ],
    nodes: []
  };
  const topDefault = passNet.topConnections(network);
  assert.equal(topDefault.length, 3);
  assert.equal(topDefault[2].count, 3);

  const topCustom = passNet.topConnections(network, 2);
  assert.equal(topCustom.length, 2);

  const topInvalidN = passNet.topConnections(network, 'bad');
  assert.equal(topInvalidN.length, 3);

  const topInvalidNet = passNet.topConnections(null, 2);
  assert.deepEqual(topInvalidNet, []);
});

test('mostInvolved tie-break: highest total passes + received, ties by lowest node id', () => {
  const network = {
    edges: [],
    nodes: [
      { id: 10, name: 'Ten', passes: 3, received: 2 },
      { id: 5, name: 'Five', passes: 3, received: 2 }
    ]
  };
  assert.equal(passNet.mostInvolved(network), 5);

  const emptyNet = { edges: [], nodes: [] };
  assert.equal(passNet.mostInvolved(emptyNet), null);
  assert.equal(passNet.mostInvolved(null), null);
});

test('malformed and non-array input: handles non-array events and malformed entries gracefully', () => {
  for (const input of [null, undefined, {}, 'string', 123]) {
    assert.deepEqual(passNet.buildPassNetwork(input, { team: 'A' }), { edges: [], nodes: [] });
  }

  const malformedEvents = [
    null,
    'string event',
    { type: { name: 'Shot' } },
    { type: { name: 'Pass' }, team: { name: 'A' }, player: null },
    { type: { name: 'Pass' }, team: { name: 'A' }, player: { id: 1 } }
  ];
  const network = passNet.buildPassNetwork(malformedEvents, { team: 'A' });
  assert.deepEqual(network, { edges: [], nodes: [] });
});
