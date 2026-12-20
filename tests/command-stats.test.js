const test = require('node:test');
const assert = require('node:assert/strict');
const { getCommandStats } = require('../src/lib/commandStats');

test('counts unique loaded command modules across prefix and slash collections', () => {
  const sharedHybrid = { name: 'help' };
  const prefixOnly = { name: 'daily' };
  const slashOnly = { data: { name: 'status' } };

  const client = {
    prefixCommands: new Map([
      ['help', sharedHybrid],
      ['h', sharedHybrid],
      ['daily', prefixOnly],
    ]),
    commands: new Map([
      ['help', sharedHybrid],
      ['status', slashOnly],
    ]),
  };

  assert.deepEqual(getCommandStats(client, { general: {}, moderation: {} }), {
    commandCount: 3,
    prefixTriggerCount: 3,
    helpModuleCount: 2,
  });
});

test('handles missing command collections safely', () => {
  assert.deepEqual(getCommandStats({}, null), {
    commandCount: 0,
    prefixTriggerCount: 0,
    helpModuleCount: 0,
  });
});
