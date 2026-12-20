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
      '**Prefix:** `' + guildPrefix + '`  •  **Browse:** `.help <module>` or `.help <command>`'
    ));
  const avatar = client.user.displayAvatarURL({ extension: 'png', size: 256 });
  if (avatar) header.setThumbnailAccessory(new ThumbnailBuilder().setURL(avatar));
  container.addSectionComponents(header)
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(
      '### Kona at a glance\n' +
      '**' + stats.commandCount.toLocaleString('en-US') + '** command entry points  •  **' +
      stats.uniqueCommandCount.toLocaleString('en-US') + '** unique command modules\n' +
      '-# ' + stats.prefixTriggerCount.toLocaleString('en-US') + ' prefix names (aliases included) · ' +
      stats.helpModuleCount + ' help modules.'
    ))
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
        .setEmoji(emojis[group.emoji])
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
    .addTextDisplayComponents(new TextDisplayBuilder().setContent('## ' + emojis[group.emoji] + ' ' + group.label))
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
  let directories = [];

  try {
    directories = fs.readdirSync(root, { withFileTypes: true })
      .filter(entry => entry.isDirectory() && !excludedDirectories.has(entry.name.toLowerCase()))
      .map(entry => entry.name);
  } catch {
    return commands;
  }

  for (const directory of directories) {
    const fullPath = path.join(root, directory);
    if (!fs.existsSync(fullPath)) continue;

    let files = [];
    try {
      files = fs.readdirSync(fullPath, { withFileTypes: true })
        .filter(entry => entry.isFile() && entry.name.endsWith('.js'))
        .map(entry => path.join(fullPath, entry.name));
    } catch {
      continue;
    }

    for (const filePath of files) {
      try {
        const command = require(filePath);
        if (command && typeof command.name === 'string' && typeof command.execute === 'function') {
          commands.push(command);
        }
      } catch {
        // A broken optional command should not prevent the help menu from opening.
      }
    }
  }

  return commands;
}

function makeCommandPage(guide) {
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

  const container = new ContainerBuilder().setAccentColor(0x5865F2)
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(
      '## ' + emojis.info + ' ' + guide.name + ' • Command Guide'
    ))
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(guide.description))
    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(details.join('\n\n')))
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
    filter: i => i.customId === 'kona_help_home' || i.customId === 'kona_command_help_home' || i.customId.startsWith('kona_help_group:') || i.customId.startsWith('kona_help_module:')
  });
  collector.on('collect', async i => {
    if (i.user.id !== ownerId) {
      return i.reply({ content: 'Only the person who opened this help menu can use it.', ephemeral: true });
    }
    if (i.customId === 'kona_help_home' || i.customId === 'kona_command_help_home') {
      await i.update({ components: [makeHome(client, prefix, registry)] });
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
  data: new SlashCommandBuilder().setName('help').setDescription('Show all available commands')
    .addStringOption(option => option.setName('category').setDescription('Category, module, or command to view').setRequired(false)),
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
    const rawArg = isSlash ? interactionOrMessage.options.getString('category') : (args.length ? args.join(' ') : null);
    const target = resolveHelpTarget(rawArg, registry);

    if (target.type === 'module') {
      return sendHelp(target.key, interactionOrMessage, { homeButton: true });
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
