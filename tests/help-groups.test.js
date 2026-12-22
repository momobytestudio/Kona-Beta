const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');

function loadHelpRegistry() {
  const target = require.resolve('../src/lib/helpMenu');
  const originalLoad = Module._load;

  Module._load = function (request, parent, isMain) {
    if (parent?.filename === target && request === 'discord.js') {
      return {
        ContainerBuilder: class {},
        TextDisplayBuilder: class {},
        SeparatorBuilder: class {},
        SeparatorSpacingSize: { Small: 1 },
        MessageFlags: {},
      };
    }
    if (parent?.filename === target && request === './pagination') {
      return { createPaginationSession: () => ({}) };
    }
    return originalLoad.call(this, request, parent, isMain);
  };

  try {
    return require(target).registry;
  } finally {
    Module._load = originalLoad;
  }
}

const registry = loadHelpRegistry();
const { GROUPS, resolveHelpTarget } = require('../src/lib/helpGroups');
const emojis = require('../src/emojis.json');

test('every help registry module belongs to exactly one home group', () => {
  const groupedModules = Object.values(GROUPS).flatMap(group => group.modules);
  const unknownModules = groupedModules.filter(key => !registry[key]);
  assert.deepEqual(unknownModules, []);

  for (const key of Object.keys(registry)) {
    assert.equal(
      groupedModules.filter(groupedKey => groupedKey === key).length,
      1,
      key + ' must appear in exactly one help group'
    );
  }

  for (const key of groupedModules) {
    assert.ok(registry[key], key + ' must exist in the help registry');
  }
});

test('legacy help module values keep resolving', () => {
  for (const key of ['general', 'j2c']) {
    assert.deepEqual(resolveHelpTarget(key, registry), { type: 'module', key });
  }

  assert.deepEqual(resolveHelpTarget('information', registry), { type: 'module', key: 'info' });
  assert.deepEqual(resolveHelpTarget('economy', registry), { type: 'home' });
  assert.deepEqual(resolveHelpTarget('rpg', registry), { type: 'home' });

  assert.deepEqual(resolveHelpTarget('utility', registry), { type: 'group', key: 'utility' });
  for (const key of ['automation', 'profiles']) {
    assert.deepEqual(resolveHelpTarget(key, registry), { type: 'group', key: 'utility' });
  }
  for (const key of ['server', 'management', 'server management']) {
    assert.deepEqual(resolveHelpTarget(key, registry), { type: 'group', key: 'server' });
  }
});

test('legacy commands are organized into dedicated information and server management groups', () => {
  assert.ok(GROUPS.information.modules.includes('info'));
  assert.ok(GROUPS.information.modules.includes('stats'));
  assert.ok(GROUPS.server.modules.includes('welcome'));
  assert.ok(GROUPS.server.modules.includes('farewell'));
  assert.ok(GROUPS.server.modules.includes('reactionroles'));
  assert.ok(GROUPS.server.modules.includes('tickets'));
  assert.ok(!GROUPS.utility.modules.includes('welcome'));
});

test('J2C has its own category and is not duplicated in utility', () => {
  assert.deepEqual(GROUPS.j2c.modules, ['j2c']);
  assert.equal(GROUPS.j2c.emoji, 'cat_join2create');
  assert.ok(!GROUPS.utility.modules.includes('j2c'));
  assert.equal(Object.values(GROUPS).flatMap(group => group.modules).filter(key => key === 'j2c').length, 1);
});

test('missing categories and typos fall back to the help home', () => {
  assert.deepEqual(resolveHelpTarget(null, registry), { type: 'home' });
  assert.deepEqual(resolveHelpTarget('not-a-real-category', registry), { type: 'home' });
});

test('all help navigation emoji keys resolve to existing custom emoji assets', () => {
  for (const [groupKey, group] of Object.entries(GROUPS)) {
    assert.equal(typeof emojis[group.emoji], 'string', groupKey + ' must reference an existing custom emoji');
    assert.match(emojis[group.emoji], /^<a?:[A-Za-z0-9_]+:\d+>$/, groupKey + ' must use a Discord custom emoji');
  }
  assert.match(emojis.cat_home, /^<a?:[A-Za-z0-9_]+:\d+>$/);
});
