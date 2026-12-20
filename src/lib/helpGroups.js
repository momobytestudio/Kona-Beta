const GROUPS = {
  moderation: {
    label: 'Moderation',
    description: 'Protect your server and manage moderation tools',
    emoji: 'cat_moderation',
    modules: ['moderation', 'automod', 'antinuke', 'logging', 'blacklist'],
  },
  server: {
    label: 'Server Management',
    description: 'Configure onboarding, roles, tickets and server automation',
    emoji: 'cat_welcome',
    modules: ['giveaway', 'vanity', 'ignore', 'media', 'autoreact', 'welcome', 'farewell', 'reactionroles', 'autopost', 'tickets'],
  },
  information: {
    label: 'Information',
    description: 'Explore bot, member, profile and server information',
    emoji: 'cat_information',
    modules: ['general', 'info', 'stats', 'leaderboard', 'tracking', 'userprofile', 'botprofile'],
  },
  fun: {
    label: 'Fun & Social',
    description: 'Games, social tools and entertainment',
    emoji: 'cat_fun',
    modules: ['fun', 'social', 'roleplay', 'animals', 'crypto', 'ai', 'pfps', 'misc'],
  },
  utility: {
    label: 'Utility',
    description: 'Useful tools, exports and everyday server utilities',
    emoji: 'cat_utility',
    modules: ['files', 'feedback', 'todo', 'voice', 'conversion'],
  },
  j2c: {
    label: 'Join-to-Create',
    description: 'Create and manage temporary voice channels',
    emoji: 'cat_join2create',
    modules: ['j2c'],
  },
  economy: {
    label: 'Economy',
    description: 'Kredits, rewards and trading',
    emoji: 'cat_social',
    modules: ['economy'],
  },
  rpg: {
    label: 'RPG',
    description: 'Adventure, battles and collections',
    emoji: 'cat_roleplay',
    modules: ['rpg'],
  },
};

const LEGACY_ALIASES = {
  utility: { type: 'group', key: 'utility' },
  automation: { type: 'group', key: 'server' },
  server: { type: 'group', key: 'server' },
  management: { type: 'group', key: 'server' },
  'server management': { type: 'group', key: 'server' },
  profiles: { type: 'group', key: 'information' },
  information: { type: 'module', key: 'info' },
};

function resolveHelpTarget(rawArg, registry) {
  const key = typeof rawArg === 'string' ? rawArg.trim().toLowerCase() : '';
  if (!key) return { type: 'home' };
  if (registry[key]) return { type: 'module', key };
  if (GROUPS[key]) return { type: 'group', key };
  if (LEGACY_ALIASES[key]) return LEGACY_ALIASES[key];
  return { type: 'home' };
}

module.exports = { GROUPS, LEGACY_ALIASES, resolveHelpTarget };
