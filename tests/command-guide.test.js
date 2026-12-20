'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildCommandCatalog,
  buildCommandGuide,
  formatCommandGuideText,
  resolveCommandQuery,
} = require('../src/lib/commandGuide');

function command(name, extra = {}) {
  return { name, execute() {}, ...extra };
}

test('command catalog indexes prefix aliases and slash command names without duplicating sources', () => {
  const shared = command('welcome', { aliases: ['welcomer'] });
  const catalog = buildCommandCatalog({
    prefixCommands: new Map([['welcome', shared], ['welcomer', shared]]),
    commands: new Map([['welcome', shared]]),
  });

  const entry = catalog.get('welcomer');
  assert.equal(entry.command, shared);
  assert.deepEqual([...entry.sources].sort(), ['prefix', 'slash']);
});

test('nested prefix command modules are discoverable by name and alias', () => {
  const userinfo = command('userinfo', { aliases: ['ui', 'user', 'whois'] });
  const catalog = buildCommandCatalog({ prefixCommands: new Map(), commands: new Map() }, [userinfo]);
  const entry = resolveCommandQuery('ui', catalog, {
    info: { commands: [{ name: 'userinfo [user]', description: 'Shows detailed information about a user' }] },
  });

  const guide = buildCommandGuide(entry, '.', {
    info: { commands: [{ name: 'userinfo [user]', description: 'Shows detailed information about a user' }] },
  });
  assert.equal(guide.name, 'userinfo');
  assert.equal(guide.usage, '.userinfo [user]');
  assert.deepEqual(guide.aliases, ['ui', 'user', 'whois']);
  assert.deepEqual(guide.availableAs, ['Prefix command']);
});

test('hybrid subcommands expose their own description and option-aware usage', () => {
  const welcome = command('welcome', {
    aliases: ['welcomer'],
    description: 'Manage welcome settings',
    data: {
      toJSON: () => ({
        options: [
          { type: 1, name: 'setup', description: 'Setup welcome messages' },
          { type: 1, name: 'add', description: 'Add a welcome template', options: [
            { type: 7, name: 'channel', required: true },
            { type: 3, name: 'template', required: true },
          ] },
        ],
      }),
    },
  });
  const catalog = buildCommandCatalog({
    prefixCommands: new Map([['welcome', welcome]]),
    commands: new Map([['welcome', welcome]]),
  });
  const entry = resolveCommandQuery('welcome add', catalog);
  const guide = buildCommandGuide(entry, '!', {});

  assert.equal(guide.name, 'welcome add');
  assert.equal(guide.description, 'Add a welcome template');
  assert.equal(guide.usage, '!welcome add <channel> <template>');
  assert.deepEqual(guide.availableAs, ['Prefix command', 'Slash command']);
  assert.deepEqual(guide.subcommands, []);

  const rootGuide = buildCommandGuide(resolveCommandQuery('welcome', catalog), '!', {});
  assert.deepEqual(rootGuide.subcommands, [
    { name: 'setup', description: 'Setup welcome messages' },
    { name: 'add', description: 'Add a welcome template' },
  ]);
});

test('moderation guides show the permissions enforced by the legacy command handlers', () => {
  const ban = command('ban', { description: 'Ban users from the server' });
  const catalog = buildCommandCatalog({ prefixCommands: new Map(), commands: new Map() }, [ban]);
  const guide = buildCommandGuide(resolveCommandQuery('ban', catalog), '.', {
    moderation: { commands: [{ name: 'ban <user> [reason]', description: 'Ban a user from the server' }] },
  });

  assert.deepEqual(guide.permissions.user, ['Ban Members']);
  assert.deepEqual(guide.permissions.bot, ['Ban Members']);
});

test('unfinished Economy and RPG commands are excluded from command guides', () => {
  const economy = command('daily');
  const rpg = command('adventure');
  const regular = command('userinfo');
  const catalog = buildCommandCatalog({ prefixCommands: new Map([
    ['daily', economy], ['adventure', rpg], ['userinfo', regular],
  ]) });

  const registry = {
    economy: { commands: [{ name: 'daily', description: 'Daily reward' }] },
    rpg: { commands: [{ name: 'adventure start', description: 'Adventure' }] },
    info: { commands: [{ name: 'userinfo', description: 'User information' }] },
  };

  assert.equal(resolveCommandQuery('daily', catalog, registry), null);
  assert.equal(resolveCommandQuery('adventure', catalog, registry), null);
  assert.equal(resolveCommandQuery('userinfo', catalog, registry).command, regular);
});

test('missing commands return null rather than a guessed guide', () => {
  const catalog = buildCommandCatalog({ prefixCommands: new Map(), commands: new Map() });
  assert.equal(resolveCommandQuery('not-a-command', catalog), null);
});

test('owner and internal test commands are never exposed as public guides', () => {
  const internal = command('eval', { ownerOnly: true });
  const testCommand = command('rpgtest', { testerOnly: true });
  const catalog = buildCommandCatalog({ prefixCommands: new Map([
    ['eval', internal], ['rpgtest', testCommand],
  ]) });

  assert.equal(resolveCommandQuery('eval', catalog), null);
  assert.equal(resolveCommandQuery('rpgtest', catalog), null);
});

test('command guide sections use real line breaks, never escaped slash-n text', () => {
  const commandEntry = command('userinfo', {
    aliases: ['ui', 'user', 'whois'],
    description: 'Shows detailed information about a user',
  });
  const catalog = buildCommandCatalog({
    prefixCommands: new Map([['userinfo', commandEntry]]),
    commands: new Map(),
  });
  const guide = buildCommandGuide(resolveCommandQuery('userinfo', catalog), '.', {
    info: { commands: [{ name: 'userinfo [user]', description: 'Shows detailed information about a user' }] },
  });
  const content = formatCommandGuideText(guide);

  assert.ok(content.includes('### Usage\n`.userinfo [user]`'));
  assert.ok(content.includes('### Aliases\n`ui`, `user`, `whois`'));
  assert.ok(content.includes('### Permissions\nNo permission requirements are declared'));
  assert.ok(content.includes('### Available as\nPrefix command'));
  assert.equal(content.includes('\\n'), false);
});

test('slash-only commands use their registered name and slash syntax', () => {
  const slashOnly = {
    data: {
      toJSON: () => ({
        name: 'lookup',
        options: [{ type: 3, name: 'query', required: true }],
      }),
    },
    execute() {},
  };
  const catalog = buildCommandCatalog({
    prefixCommands: new Map(),
    commands: new Map([['lookup', slashOnly]]),
  });
  const guide = buildCommandGuide(resolveCommandQuery('lookup', catalog), '.', {});

  assert.equal(guide.name, 'lookup');
  assert.equal(guide.usage, '/lookup <query>');
  assert.deepEqual(guide.availableAs, ['Slash command']);
});

test('nested multiword legacy commands resolve to their canonical prefix usage', () => {
  const listRoles = command('roles', {
    description: 'List all roles in the server',
    usage: 'list roles',
    helpLookupNames: ['general list roles', 'list roles'],
  });
  const ignoreAdd = command('add', {
    description: 'Add a command to the ignore list',
    helpLookupNames: ['ignore command add', 'command add'],
  });
  const catalog = buildCommandCatalog({
    prefixCommands: new Map(),
    commands: new Map(),
  }, [listRoles, ignoreAdd]);
  const registry = {
    general: { commands: [{ name: 'list roles', description: 'List all roles in the server' }] },
    ignore: { commands: [{ name: 'command add', description: 'Add a command to the ignore list' }] },
  };

  const rolesGuide = buildCommandGuide(resolveCommandQuery('list roles', catalog, registry), '.', registry);
  const ignoreGuide = buildCommandGuide(resolveCommandQuery('ignore command add', catalog, registry), '.', registry);

  assert.equal(rolesGuide.name, 'list roles');
  assert.equal(rolesGuide.usage, '.list roles');
  assert.equal(ignoreGuide.name, 'ignore command add');
  assert.equal(ignoreGuide.usage, '.ignore command add');
});

test('shared legacy command names remain available when Economy also uses the name', () => {
  const leaderboard = command('leaderboard');
  const stocks = command('stocks');
  const catalog = buildCommandCatalog({
    prefixCommands: new Map([['leaderboard', leaderboard], ['stocks', stocks]]),
    commands: new Map(),
  });
  const registry = {
    economy: { commands: [{ name: 'leaderboard global wallet', description: 'Economy leaderboard' }, { name: 'stocks', description: 'Stock rankings' }] },
    tracking: { commands: [{ name: 'leaderboard messages', description: 'Message leaderboard' }] },
  };

  assert.equal(resolveCommandQuery('leaderboard', catalog, registry).command, leaderboard);
  assert.equal(resolveCommandQuery('stocks', catalog, registry), null);
});

test('mixed leaderboard command hides only its unfinished Economy subcommand', () => {
  const leaderboard = command('leaderboard', {
    aliases: ['lb'],
    data: {
      toJSON: () => ({
        options: [
          { type: 1, name: 'messages', description: 'View the message leaderboard' },
          { type: 1, name: 'invites', description: 'View the invite leaderboard' },
          { type: 1, name: 'global', description: 'View global Kredits leaderboards' },
        ],
      }),
    },
  });
  const catalog = buildCommandCatalog({
    prefixCommands: new Map([['leaderboard', leaderboard], ['lb', leaderboard]]),
    commands: new Map([['leaderboard', leaderboard]]),
  });
  const registry = {
    economy: { commands: [{ name: 'leaderboard global wallet / networth / stocks', description: 'Global economy rankings' }] },
    tracking: { commands: [
      { name: 'leaderboard messages', description: 'Message leaderboard' },
      { name: 'leaderboard invites', description: 'Invite leaderboard' },
    ] },
  };

  const rootGuide = buildCommandGuide(resolveCommandQuery('leaderboard', catalog, registry), '.', registry);
  assert.deepEqual(rootGuide.subcommands.map(item => item.name), ['messages', 'invites']);
  assert.equal(resolveCommandQuery('leaderboard global', catalog, registry), null);
});
