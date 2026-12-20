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
  ThumbnailBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const config = require('../../config');
const emojis = require('../../emojis.json');
const fs = require('node:fs');
const path = require('node:path');

const { GROUPS, resolveHelpTarget } = require('../../lib/helpGroups');
const {
  buildCommandCatalog,
  buildCommandGuide,
  formatCommandGuideText,
  resolveCommandQuery,
} = require('../../lib/commandGuide');
function footer(container) {
  return container
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('-# Powered By MomoByte Studio'));
}

function makeHome(client, guildPrefix, registry) {
  const container = new ContainerBuilder().setAccentColor(0x5865F2);
  const { getCommandStats } = require('../../lib/commandStats');
  const stats = getCommandStats(client, registry);
  const header = new SectionBuilder()
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona • Help Center'))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(
      'Your server, your tools. Choose a category below to explore commands.\n' +
      '**Prefix:** `' + guildPrefix + '`\n' +
      '**Browse:** `.help` opens categories · `.help userinfo` opens a command guide.'
    ));
  const avatar = client.user.displayAvatarURL({ extension: 'png', size: 256 });
  if (avatar) header.setThumbnailAccessory(new ThumbnailBuilder().setURL(avatar));
  container.addSectionComponents(header)
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(
      '### Kona at a glance\n' +
      '**' + stats.commandCount.toLocaleString('en-US') + '** command entry points\n' +
      '**' + stats.uniqueCommandCount.toLocaleString('en-US') + '** unique command modules\n' +
      '**' + stats.prefixTriggerCount.toLocaleString('en-US') + '** prefix names (aliases included)\n' +
      '**' + stats.helpModuleCount + '** help modules.'
    ))
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('### Explore categories'));
  const categoryMenu = new StringSelectMenuBuilder()
    .setCustomId('kona_help_category')
    .setPlaceholder('Browse help categories')
    .addOptions(Object.entries(GROUPS).map(([key, group]) => ({
      label: group.label,
      value: key,
      description: group.description.slice(0, 100),
      emoji: emojis[group.emoji],
    })));
  container.addActionRowComponents(new ActionRowBuilder().addComponents(categoryMenu));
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
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('## ' + (emojis[group.emoji] ? emojis[group.emoji] + ' ' : '') + group.label))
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
    new ButtonBuilder().setCustomId('kona_help_home').setLabel('Home').setEmoji(emojis.cat_home).setStyle(ButtonStyle.Secondary)
  ));
  return footer(container);
}


function loadNestedPrefixCommands() {
  const root = path.join(__dirname, '../../commands/prefix');
  const excludedDirectories = new Set(['owner', 'economy', 'rpg', 'music']);
  const commands = [];
  const visitedFiles = new Set();

  function collectFiles(directory) {
    let entries = [];
    try {
      entries = fs.readdirSync(directory, { withFileTypes: true });
    } catch {
      return [];
    }

    const files = [];
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (excludedDirectories.has(entry.name.toLowerCase())) continue;
        files.push(...collectFiles(path.join(directory, entry.name)));
      } else if (directory !== root && entry.isFile() && entry.name.endsWith('.js')) {
        files.push(path.join(directory, entry.name));
      }
    }
    return files;
  }

  for (const filePath of collectFiles(root)) {
    if (visitedFiles.has(filePath)) continue;
    visitedFiles.add(filePath);
    try {
      const command = require(filePath);
      if (command && typeof command.execute === 'function') {
        const relativeParts = path.relative(root, filePath).replace(/\.js$/, '').split(path.sep);
        const usageName = String(command.usage || '').trim().replace(/^[!?.$]+/, '');
        const helpLookupNames = [
          relativeParts.join(' '),
          relativeParts.slice(-2).join(' '),
          usageName,
        ].filter(Boolean);
        commands.push({ ...command, helpLookupNames });
      }
    } catch {
      // A broken optional command should not prevent the help menu from opening.
    }
  }

  return commands;
}

function makeCommandPage(guide) {
  const container = new ContainerBuilder().setAccentColor(0x5865F2)
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(
      '## ' + emojis.info + ' ' + guide.name + ' • Command Guide'
    ))
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(guide.description))
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(formatCommandGuideText(guide)))
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('-# Powered By MomoByte Studio'));

  container.addActionRowComponents(new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('kona_command_help_home').setLabel('Home')
      .setEmoji(emojis.cat_home).setStyle(ButtonStyle.Secondary)
  ));
  return container;
}

function makeCommandNotFoundPage(query) {
  const safeQuery = String(query || '').replace(/\`/g, '');
  const container = new ContainerBuilder().setAccentColor(0x5865F2)
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('## ' + emojis.info + ' Command Not Found'))
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(
      'I couldn’t find a command matching \`' + safeQuery + '\`.\n\n' +
      'Try \`.help\` to browse categories or \`.help <command>\` to open a command guide.'
    ))
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('-# Powered By MomoByte Studio'));

  container.addActionRowComponents(new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('kona_command_help_home').setLabel('Home')
      .setEmoji(emojis.cat_home).setStyle(ButtonStyle.Secondary)
  ));
  return container;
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
    filter: i => i.customId === 'kona_help_home' || i.customId === 'kona_command_help_home' || i.customId === 'kona_help_category' || i.customId.startsWith('kona_help_group:') || i.customId.startsWith('kona_help_module:')
  });
  collector.on('collect', async i => {
    if (i.user.id !== ownerId) {
      return i.reply({ content: 'Only the person who opened this help menu can use it.', ephemeral: true });
    }
    if (i.customId === 'kona_help_home' || i.customId === 'kona_command_help_home') {
      await i.update({ components: [makeHome(client, prefix, registry)] });
      return;
    }
    if (i.customId === 'kona_help_category') {
      const key = i.values[0];
      if (!GROUPS[key]) return i.deferUpdate();
      return i.update({ components: [makeGroupPage(key, registry, client)] });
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
        const updated = await interaction.update({ components: [makeHome(client, prefix, registry)] });
        const homeMessage = updated || message;
        attachHomeCollector(homeMessage, ownerId, client, guildId, registry, prefix);
      },
    });
  });
  collector.on('end', async (_, reason) => {
    if (reason === 'module-opened') return;
    try {
      const disabled = makeHome(client, prefix, registry);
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
  data: new SlashCommandBuilder().setName('help').setDescription('Browse categories or view a command guide')
    .addStringOption(option => option.setName('category').setDescription('Category, module, or command to view').setRequired(false)),
  name: 'help',
  description: 'Browse categories or view a command guide',
  aliases: ['h'],
  category: 'information',

  async execute(interactionOrMessage, args = []) {
    const isSlash = interactionOrMessage.isChatInputCommand?.();
    const { client } = interactionOrMessage;
    const user = isSlash ? interactionOrMessage.user : interactionOrMessage.author;
    const guildId = interactionOrMessage.guildId;
    const { sendHelp, registry } = require('../../lib/helpMenu');
    const rawArg = isSlash ? interactionOrMessage.options.getString('category') : (args.length ? args.join(' ') : null);
    const target = resolveHelpTarget(rawArg, registry);

    if (target.type === 'module') {
      const prefix = await getPrefix(guildId);
      return sendHelp(target.key, interactionOrMessage, {
        homeButton: true,
        onHome: async interaction => {
          const updated = await interaction.update({ components: [makeHome(client, prefix, registry)] });
          const homeMessage = updated || interaction.message;
          attachHomeCollector(homeMessage, user.id, client, guildId, registry, prefix);
        },
      });
    }
    if (target.type === 'home' && rawArg) {
      const catalog = buildCommandCatalog(client, loadNestedPrefixCommands());
      const entry = resolveCommandQuery(rawArg, catalog, registry);
      const prefix = await getPrefix(guildId);
      const guide = entry ? buildCommandGuide(entry, prefix, registry) : null;
      const reply = await interactionOrMessage.reply({
        components: [guide ? makeCommandPage(guide) : makeCommandNotFoundPage(rawArg)],
        flags: MessageFlags.IsComponentsV2,
        fetchReply: true,
        allowedMentions: { parse: [] },
      });
      return attachHomeCollector(reply, user.id, client, guildId, registry, prefix);
    }

    if (target.type === 'group') {
      const prefix = await getPrefix(guildId);
      const reply = await interactionOrMessage.reply({
        components: [makeGroupPage(target.key, registry, client)],
        flags: MessageFlags.IsComponentsV2,
        fetchReply: true,
      });
      return attachHomeCollector(reply, user.id, client, guildId, registry, prefix);
    }

    const prefix = await getPrefix(guildId);
    const reply = await interactionOrMessage.reply({
      components: [makeHome(client, prefix, registry)],
      flags: MessageFlags.IsComponentsV2,
      fetchReply: true,
    });
    return attachHomeCollector(reply, user.id, client, guildId, registry, prefix);
  },
};
