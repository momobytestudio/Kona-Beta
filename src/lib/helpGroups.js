const GROUPS = {
  moderation: { label: 'Moderation', description: 'Protect and manage your server', emoji: 'cat_moderation', modules: ['moderation', 'automod', 'antinuke', 'logging', 'blacklist'] },
  economy: { label: 'Economy', description: 'Kredits, rewards and trading', emoji: 'cat_social', modules: ['economy'] },
  rpg: { label: 'RPG', description: 'Adventure, battles and collections', emoji: 'cat_roleplay', modules: ['rpg'] },
  fun: { label: 'Fun & Social', description: 'Games, social and entertainment', emoji: 'cat_fun', modules: ['fun', 'roleplay', 'animals', 'social', 'crypto', 'ai', 'pfps', 'misc'] },
  j2c: { label: 'Join-to-Create', description: 'Create and manage temporary voice channels', emoji: 'cat_join2create', modules: ['j2c'] },
  utility: { label: 'Server & Utility', description: 'Setup, information and server tools', emoji: 'cat_utility', modules: ['general', 'info', 'stats', 'files', 'giveaway', 'vanity', 'feedback', 'ignore', 'media', 'todo', 'voice', 'autoreact', 'welcome', 'farewell', 'leaderboard', 'userprofile', 'botprofile', 'conversion', 'tracking', 'reactionroles', 'autopost', 'tickets'] },
};

const LEGACY_ALIASES = {
  utility: { type: 'group', key: 'utility' },
  automation: { type: 'group', key: 'utility' },
  profiles: { type: 'group', key: 'utility' },
  information: { type: 'module', key: 'info' },
};

function resolveHelpTarget(rawArg, registry) {
  const key = typeof rawArg === 'string' ? rawArg.trim().toLowerCase() : '';
  if (!key) return { type: 'home' };
  if (registry[key]) return { type: 'module', key };
  if (LEGACY_ALIASES[key]) return LEGACY_ALIASES[key];
  return { type: 'home' };
}

module.exports = { GROUPS, LEGACY_ALIASES, resolveHelpTarget };
