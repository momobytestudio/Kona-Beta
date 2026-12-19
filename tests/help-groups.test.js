const test = require('node:test');
const assert = require('node:assert/strict');

const { registry } = require('../src/lib/helpMenu');
const { GROUPS, resolveHelpTarget } = require('../src/lib/helpGroups');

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

test('legacy help category values keep resolving', () => {
  for (const key of ['general', 'music', 'j2c', 'economy', 'rpg']) {
    assert.deepEqual(resolveHelpTarget(key, registry), { type: 'module', key });
  }

  assert.deepEqual(resolveHelpTarget('information', registry), { type: 'module', key: 'info' });

  for (const key of ['utility', 'automation', 'profiles']) {
    assert.deepEqual(resolveHelpTarget(key, registry), { type: 'group', key: 'utility' });
  }
});

test('missing categories and typos fall back to the help home', () => {
  assert.deepEqual(resolveHelpTarget(null, registry), { type: 'home' });
  assert.deepEqual(resolveHelpTarget('not-a-real-category', registry), { type: 'home' });
});
