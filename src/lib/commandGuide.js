'use strict';

const OWNER_COMMAND_NAMES = new Set([
  'adminlock', 'commandlock', 'commandunlock', 'dbstatus', 'dm', 'errorlog', 'eval',
  'guildinvite', 'guildleave', 'kona', 'listservers', 'maintenance', 'noprefix',
  'ownerhelp', 'premiumgrant', 'reboot', 'setstatus', 'team', 'rpgtest',
]);

const UNFINISHED_COMMAND_NAMES = new Set([
  'economy', 'daily', 'weekly', 'work', 'inventory', 'shop', 'stocks',
  'adventure', 'battle', 'collection', 'equipment', 'quests', 'summon', 'rpgtest',
]);

const PERMISSION_HINTS = {
  ban: ['Ban Members'],
  softban: ['Ban Members'],
  tempban: ['Ban Members'],
  unban: ['Ban Members'],
  kick: ['Kick Members'],
  mute: ['Moderate Members'],
  unmute: ['Moderate Members'],
  lock: ['Manage Channels'],
  unlock: ['Manage Channels'],
  slowmode: ['Manage Channels'],
  give: ['Manage Roles'],
  remove: ['Manage Roles'],
  temprole: ['Manage Roles'],
  purge: ['Manage Messages'],
};

function normalizeLookup(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}


function getCommandName(command) {
  if (command?.name) return normalizeLookup(command.name);
  try {
    const data = typeof command?.data?.toJSON === 'function' ? command.data.toJSON() : command?.data;
    return normalizeLookup(data?.name);
  } catch {
    return '';
  }
}

function normalizeValues(value) {
  if (Array.isArray(value)) return value.map(item => String(item).trim()).filter(Boolean);
  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map(item => item.trim()).filter(Boolean);
  }
  return [];
}

function addCommandToCatalog(catalog, command, source) {
  if (!command || typeof command !== 'object' || typeof command.execute !== 'function') return;
  const usageName = String(command.usage || '').trim().replace(/^[!?.$]+/, '');
  const names = [getCommandName(command), ...normalizeValues(command.aliases), ...normalizeValues(command.helpLookupNames), usageName]
    .map(normalizeLookup)
    .filter(Boolean);
  if (!names.length) return;

  let entry = catalog.get(names[0]);
  if (!entry || entry.command !== command) {
    entry = { command, sources: new Set() };
  }
  entry.sources.add(source);

  for (const name of names) {
    const existing = catalog.get(name);
    if (!existing || existing.command === command) catalog.set(name, entry);
  }
}

function buildCommandCatalog(client, nestedCommands = []) {
  const catalog = new Map();
  const addCollection = (collection, source) => {
    if (!collection || typeof collection.values !== 'function') return;
    for (const command of new Set(collection.values())) addCommandToCatalog(catalog, command, source);
  };

  addCollection(client?.prefixCommands, 'prefix');
  addCollection(client?.commands, 'slash');
  for (const command of nestedCommands) addCommandToCatalog(catalog, command, 'prefix');
  return catalog;
}

function getSlashOptions(command) {
  try {
    const data = typeof command?.data?.toJSON === 'function' ? command.data.toJSON() : command?.data;
    return Array.isArray(data?.options) ? data.options : [];
  } catch {
    return [];
  }
}

function getSubcommand(command, name) {
  const wanted = normalizeLookup(name);
  if (!wanted) return null;
  const option = getSlashOptions(command).find(item =>
    (item.type === 1 || item.type === 2) && normalizeLookup(item.name) === wanted
  );
  if (!option) return null;
  if (option.type === 2) return { ...option, isGroup: true };
  return option;
}

function findRegistryEntry(commandName, registry = {}) {
  const wanted = normalizeLookup(commandName);
  for (const [moduleKey, module] of Object.entries(registry)) {
    if (moduleKey === 'economy' || moduleKey === 'rpg') continue;
    for (const item of module.commands || []) {
      const entryName = normalizeLookup(item.name);
      const firstToken = entryName.split(/[\s<[]/)[0];
      if (entryName === wanted || firstToken === wanted || wanted.endsWith(' ' + entryName)) return { ...item, moduleKey };
    }
  }
  return null;
}

function isExcludedCommand(command, registry = {}) {
  const name = getCommandName(command);
  const category = normalizeLookup(command?.category);
  if (!name || OWNER_COMMAND_NAMES.has(name) || OWNER_COMMAND_NAMES.has(name.split(' ')[0]) || UNFINISHED_COMMAND_NAMES.has(name) || UNFINISHED_COMMAND_NAMES.has(name.split(' ')[0]) || command?.ownerOnly || command?.developerOnly || command?.testerOnly) return true;
  if (category.includes('economy') || category === 'rpg' || category === 'owner') return true;

  const excluded = new Set();
  const allowed = new Set();
  for (const [moduleKey, module] of Object.entries(registry)) {
    for (const item of module.commands || []) {
      const firstToken = normalizeLookup(item.name).split(/[\s<[]/)[0];
      if (moduleKey === 'economy' || moduleKey === 'rpg') excluded.add(firstToken);
      else allowed.add(firstToken);
    }
  }
  const firstToken = name.split(' ')[0];
  return (excluded.has(name) || excluded.has(firstToken)) &&
    !(allowed.has(name) || allowed.has(firstToken));
}


function isExcludedSubcommand(command, subcommand, registry = {}) {
  const fullName = normalizeLookup(getCommandName(command) + ' ' + subcommand?.name);
  if (!fullName) return false;

  for (const key of ['economy', 'rpg']) {
    for (const item of registry[key]?.commands || []) {
      const entryName = normalizeLookup(item.name);
      if (entryName === fullName || entryName.startsWith(fullName + ' ')) return true;
    }
  }
  return false;
}

function optionUsage(options = []) {
  return options
    .filter(option => option.type !== 1 && option.type !== 2)
    .map(option => option.required ? '<' + option.name + '>' : '[' + option.name + ']')
    .join(' ');
}


function formatUsage(rawUsage, prefix, hasPrefix) {
  const value = String(rawUsage || '').trim();
  if (!value) return (hasPrefix ? prefix : '/') ;
  if (value.startsWith('/')) return value;
  if (hasPrefix && value.startsWith(prefix)) return value;
  if (/^[!?.$]/.test(value)) return (hasPrefix ? prefix : '/') + value.slice(1);
  return (hasPrefix ? prefix : '/') + value;
}

function permissionData(command) {
  const name = getCommandName(command);
  const user = normalizeValues(command?.userPermissions || command?.requiredUserPermissions);
  const bot = normalizeValues(command?.botPermissions || command?.requiredBotPermissions);
  const shared = normalizeValues(command?.permissions);
  if (!user.length && !bot.length && !shared.length && PERMISSION_HINTS[name]) {
    return { user: PERMISSION_HINTS[name], bot: PERMISSION_HINTS[name], shared: [] };
  }
  return { user, bot, shared };
}

function buildCommandGuide(entry, prefix, registry = {}) {
  if (!entry?.command) return null;
  const command = entry.command;
  const commandName = getCommandName(command);
  const subcommand = entry.subcommand || null;
  const lookupName = entry.lookupName || commandName;
  const registryEntry = findRegistryEntry(lookupName, registry);
  const description = String(
    subcommand?.description ||
    command.description ||
    registryEntry?.description ||
    'No description has been provided.'
  );
  const aliases = normalizeValues(command.aliases);
  const permissions = permissionData(command);
  const userPermissions = permissions.user;
  const botPermissions = permissions.bot;
  const sharedPermissions = permissions.shared;
  const hasPrefix = Boolean(entry.sources?.has('prefix'));
  const usagePrefix = hasPrefix ? prefix : '/';
  const optionText = optionUsage(getSlashOptions(command));
  const rawUsage = command.usage || command.help?.usage || command.syntax ||
    (lookupName.includes(' ') ? lookupName : registryEntry?.name || commandName + (optionText ? ' ' + optionText : ''));
  const usage = subcommand
    ? usagePrefix + commandName + ' ' + subcommand.name + (optionUsage(subcommand.options) ? ' ' + optionUsage(subcommand.options) : '')
    : formatUsage(rawUsage, prefix, hasPrefix);
  const examples = normalizeValues(command.examples || command.help?.examples);
  const subcommands = subcommand ? [] : getSlashOptions(command)
    .filter(option => option.type === 1 && !isExcludedSubcommand(command, option, registry))
    .map(option => ({ name: option.name, description: option.description || 'No description provided.' }));
  const availableAs = [
    entry.sources?.has('prefix') ? 'Prefix command' : null,
    entry.sources?.has('slash') ? 'Slash command' : null,
  ].filter(Boolean);

  return {
    name: subcommand ? commandName + ' ' + subcommand.name : lookupName,
    description,
    usage: String(usage),
    aliases,
    permissions: { user: userPermissions, bot: botPermissions, shared: sharedPermissions },
    examples,
    availableAs,
    subcommands: subcommand?.isGroup
      ? (subcommand.options || []).filter(option => option.type === 1).map(option => ({
          name: subcommand.name + ' ' + option.name,
          description: option.description || 'No description provided.'
        }))
      : subcommands,
    moduleKey: registryEntry?.moduleKey || null,
  };
}


function formatCommandGuideText(guide) {
  const permissionLines = [
    guide.permissions.user.length ? '**You:** ' + guide.permissions.user.join(', ') : null,
    guide.permissions.bot.length ? '**Kona:** ' + guide.permissions.bot.join(', ') : null,
    !guide.permissions.user.length && !guide.permissions.bot.length && guide.permissions.shared.length
      ? guide.permissions.shared.join(', ') : null,
  ].filter(Boolean);

  if (!permissionLines.length) {
    permissionLines.push('No permission requirements are declared in this command’s metadata.');
  }

  const details = [
    '### Usage\n\`' + guide.usage + '\`',
    '### Aliases\n' + (guide.aliases.length
      ? guide.aliases.map(alias => '\`' + alias + '\`').join(', ')
      : 'No aliases'),
    '### Permissions\n' + permissionLines.join('\n'),
    '### Available as\n' + (guide.availableAs.length ? guide.availableAs.join(' · ') : 'Command entry point'),
  ];

  if (guide.subcommands.length) {
    details.push('### Subcommands\n' + guide.subcommands.map(item =>
      '\`' + item.name + '\` — ' + item.description
    ).join('\n'));
  }
  if (guide.examples.length) {
    details.push('### Examples\n' + guide.examples.map(example => '\`' + example + '\`').join('\n'));
  }

  return details.join('\n\n');
}

function resolveCommandQuery(query, catalog, registry = {}) {
  const normalized = normalizeLookup(query);
  if (!normalized) return null;
  const exactEntry = catalog.get(normalized);
  if (exactEntry && !isExcludedCommand(exactEntry.command, registry)) {
    const canonicalName = getCommandName(exactEntry.command);
    return { ...exactEntry, lookupName: normalized.includes(' ') ? normalized : canonicalName };
  }
  const [root, ...rest] = normalized.split(' ');
  const entry = catalog.get(root);
  if (!entry || isExcludedCommand(entry.command, registry)) return null;

  if (rest.length) {
    const subcommand = getSubcommand(entry.command, rest[0]);
    if (subcommand) {
      if (isExcludedSubcommand(entry.command, subcommand, registry)) return null;
      if (rest.length > 1 && subcommand.isGroup) {
        const nested = (subcommand.options || []).find(option =>
          option.type === 1 && normalizeLookup(option.name) === rest[1]
        );
        if (nested) {
          const nestedSubcommand = { ...nested, name: subcommand.name + ' ' + nested.name };
          return { ...entry, subcommand: nestedSubcommand, lookupName: getCommandName(entry.command) + ' ' + nestedSubcommand.name };
        }
      }
      return { ...entry, subcommand, lookupName: getCommandName(entry.command) + ' ' + subcommand.name };
    }
    const nestedEntry = catalog.get(normalized);
    if (nestedEntry && !isExcludedCommand(nestedEntry.command, registry)) return { ...nestedEntry, lookupName: normalized };
  }

  return { ...entry, lookupName: getCommandName(entry.command) };
}

module.exports = {
  OWNER_COMMAND_NAMES,
  UNFINISHED_COMMAND_NAMES,
  PERMISSION_HINTS,
  normalizeLookup,
  getCommandName,
  normalizeValues,
  buildCommandCatalog,
  getSlashOptions,
  findRegistryEntry,
  isExcludedCommand,
  isExcludedSubcommand,
  buildCommandGuide,
  formatCommandGuideText,
  resolveCommandQuery,
};
