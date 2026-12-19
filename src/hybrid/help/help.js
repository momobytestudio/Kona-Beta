const {
  SlashCommandBuilder,
  ContainerBuilder,
  TextDisplayBuilder,
  SectionBuilder,
  SeparatorBuilder,
  SeparatorSpacingSize,
  StringSelectMenuBuilder,
  ActionRowBuilder,
  MessageFlags,
  ComponentType,
  ThumbnailBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const emojis = require('../../emojis.json');
const config = require('../../config');

const GROUPS = {
  music: { label: 'Music', description: 'Playback, queues and lyrics', emoji: '🎵', modules: ['music'] },
  moderation: { label: 'Moderation', description: 'Protect and manage your server', emoji: '🛡️', modules: ['moderation', 'automod', 'antinuke', 'logging', 'blacklist'] },
  economy: { label: 'Economy', description: 'Kredits, rewards and trading', emoji: '💰', modules: ['economy'] },
  rpg: { label: 'RPG', description: 'Adventure, battles and collections', emoji: '⚔️', modules: ['rpg'] },
  fun: { label: 'Fun & Social', description: 'Games, social and entertainment', emoji: '🎭', modules: ['fun', 'roleplay', 'animals', 'social', 'crypto', 'ai', 'pfps', 'misc'] },
  utility: { label: 'Server & Utility', description: 'Setup, information and server tools', emoji: '⚙️', modules: ['general', 'info', 'stats', 'files', 'giveaway', 'vanity', 'j2c', 'automod', 'feedback', 'ignore', 'media', 'todo', 'voice', 'autoreact', 'welcome', 'farewell', 'leaderboard', 'userprofile', 'botprofile', 'conversion', 'tracking', 'reactionroles', 'autopost', 'tickets'] },
};

const GROUP_ALIASES = {
  utility: 'utility',
  automation: 'utility',
  profiles: 'utility',
  information: 'utility',
};

function footer(container) {
  return container
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('-# Powered By MomoByte Studio'));
}

function makeHome(client, guildPrefix) {
  const container = new ContainerBuilder().setAccentColor(0x5865F2);
  const header = new SectionBuilder()
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona • Help Center'))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(
      'Your server, your tools. Choose a category below to explore commands.\n' +
      '**Prefix:** `' + guildPrefix + '`  •  **Commands:** `.help <module>`'
    ));
  const avatar = client.user.displayAvatarURL({ extension: 'png', size: 256 });
  if (avatar) header.setThumbnailAccessory(new ThumbnailBuilder().setURL(avatar));
  container.addSectionComponents(header)
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('### Explore categories'));
  const groupKeys = Object.keys(GROUPS);
  for (let i = 0; i < groupKeys.length; i += 3) {
    const row = new ActionRowBuilder();
    for (const key of groupKeys.slice(i, i + 3)) {
      const group = GROUPS[key];
      row.addComponents(new ButtonBuilder()
        .setCustomId('kona_help_group:' + key)
        .setLabel(group.label)
        .setEmoji(group.emoji)
        .setStyle(ButtonStyle.Secondary));
    }
    container.addActionRowComponents(row);
  }
  const links = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setLabel('Support Server').setStyle(ButtonStyle.Link).setURL(config.SUPPORT_SERVER),
    new ButtonBuilder().setLabel('Invite Kona').setStyle(ButtonStyle.Link)
      .setURL('https://discord.com/oauth2/authorize?client_id=' + client.user.id + '&scope=bot%20applications.commands&permissions=8')
  );
  container.addActionRowComponents(links);
  return footer(container);
}

function makeGroupPage(groupKey, registry, client) {
  const group = GROUPS[groupKey];
  const container = new ContainerBuilder().setAccentColor(0x5865F2);
  const available = group.modules.filter(key => registry[key]);
  const list = available.map(key => {
    const entry = registry[key];
    const label = entry.title.replace(/ Commands?$/i, '');
    return group.modules.length ? '- **' + label + '** — ' + entry.commands.length + ' commands' : '';
  }).join('\n');
  const section = new SectionBuilder()
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('## ' + group.emoji + ' ' + group.label))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(group.description + '\n\n' + list));
  const avatar = client.user.displayAvatarURL({ extension: 'png', size: 256 });
  if (avatar) section.setThumbnailAccessory(new ThumbnailBuilder().setURL(avatar));
  container.addSectionComponents(section)
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true));
  const menu = new StringSelectMenuBuilder()
    .setCustomId('kona_help_module:' + groupKey)
    .setPlaceholder('Choose a module');
  for (const key of available.slice(0, 25)) {
    const entry = registry[key];
    menu.addOptions({ label: entry.title.replace(/ Commands?$/i, '').slice(0, 100), value: key,
      description: (entry.commands.length + ' commands').slice(0, 100) });
  }
  container.addActionRowComponents(new ActionRowBuilder().addComponents(menu));
  container.addActionRowComponents(new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('kona_help_home').setLabel('Home').setEmoji('🏠').setStyle(ButtonStyle.Secondary)
  ));
  return footer(container);
}

function getPrefix(guildId) {
  return (async () => {
    let prefix = config.PREFIX;
    if (guildId) {
      const { GuildPrefix } = require('../../data/models');
      prefix = await GuildPrefix.getPrefix(guildId) || prefix;
    }
    return prefix;
  })();
}

async function attachHomeCollector(message, ownerId, client, guildId, registry, prefix) {
  const collector = message.createMessageComponentCollector({
    time: 240000,
    filter: i => i.customId === 'kona_help_home' || i.customId.startsWith('kona_help_group:') || i.customId.startsWith('kona_help_module:')
  });
  collector.on('collect', async i => {
    if (i.user.id !== ownerId) {
      return i.reply({ content: 'Only the person who opened this help menu can use it.', ephemeral: true });
    }
    if (i.customId === 'kona_help_home') {
      await i.update({ components: [makeHome(client, prefix)] });
      return;
    }
    if (i.customId.startsWith('kona_help_group:')) {
      const key = i.customId.split(':')[1];
      if (!GROUPS[key]) return i.deferUpdate();
      return i.update({ components: [makeGroupPage(key, registry, client)] });
    }
    const moduleKey = i.values[0];
    const { sendHelp } = require('../../lib/helpMenu');
    collector.stop('module-opened');
    return sendHelp(moduleKey, i, {
      useUpdate: true,
      homeButton: true,
      onHome: async interaction => {
        const updated = await interaction.update({ components: [makeHome(client, prefix)] });
        const homeMessage = updated || message;
        attachHomeCollector(homeMessage, ownerId, client, guildId, registry, prefix);
      },
    });
  });
  collector.on('end', async (_, reason) => {
    if (reason === 'module-opened') return;
    try {
      const disabled = makeHome(client, prefix);
      for (const row of disabled.components.filter(c => c.type === 1)) {
        for (const component of row.components || []) {
          if (component.data && component.data.style !== ButtonStyle.Link) component.data.disabled = true;
        }
      }
      await message.edit({ components: [disabled] });
    } catch {}
  });
}

module.exports = {
  data: new SlashCommandBuilder().setName('help').setDescription('Show all available commands')
    .addStringOption(option => option.setName('category').setDescription('Category or module to view').setRequired(false)),
  name: 'help',
  description: 'Show all available commands',
  aliases: ['h'],
  category: 'information',

  async execute(interactionOrMessage, args = []) {
    const isSlash = interactionOrMessage.isChatInputCommand?.();
    const { client } = interactionOrMessage;
    const user = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guildId = interactionOrMessage.guildId;
    const { sendHelp, registry } = require('../../lib/helpMenu');
    const rawArg = isSlash ? interactionOrMessage.options.getString('category') : (args[0] || null);
    const key = rawArg && rawArg.toLowerCase();

    if (key && registry[key]) return sendHelp(key, interactionOrMessage, { homeButton: true });
    if (key && GROUP_ALIASES[key]) {
      const prefix = await getPrefix(guildId);
      const reply = await interactionOrMessage.reply({
        components: [makeGroupPage(GROUP_ALIASES[key], registry, client)],
        flags: MessageFlags.IsComponentsV2,
        fetchReply: true,
      });
      return attachHomeCollector(reply, user.id, client, guildId, registry, prefix);
    }

    const prefix = await getPrefix(guildId);
    const reply = await interactionOrMessage.reply({
      components: [makeHome(client, prefix)],
      flags: MessageFlags.IsComponentsV2,
      fetchReply: true,
    });
    return attachHomeCollector(reply, user.id, client, guildId, registry, prefix);
  },
};
