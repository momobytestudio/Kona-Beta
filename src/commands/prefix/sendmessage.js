const {
  EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle,
  ChannelSelectMenuBuilder, ChannelType, ModalBuilder,
  TextInputBuilder, TextInputStyle, PermissionFlagsBits, Events
} = require('discord.js');

const THEME = 0x2B2D31;
const LIMIT = 25;
const TIMEOUT = 15 * 60 * 1000;

function variables(text, message) {
  if (!text) return text;
  const now = new Date();
  const values = {
    user: message.author.toString(), username: message.author.username,
    userid: message.author.id, server: message.guild.name,
    serverid: message.guild.id, membercount: String(message.guild.memberCount),
    channel: message.channel.toString(), bot: message.client.user.username,
    date: now.toLocaleDateString(), time: now.toLocaleTimeString()
  };
  return String(text).replace(/\{(user|username|userid|server|serverid|membercount|channel|bot|date|time)\}/gi,
    (match, key) => values[key.toLowerCase()] ?? match);
}

function isUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch { return false; }
}

function makeEmbed(data, message, preview = false) {
  const embed = new EmbedBuilder().setColor(data.color);
  const title = variables(data.title, message);
  const description = variables(data.description, message);
  if (title) embed.setTitle(title);
  if (description) embed.setDescription(description);
  if (data.author) {
    const author = { name: variables(data.author, message) };
    if (data.authorIcon) author.iconURL = data.authorIcon;
    embed.setAuthor(author);
  }
  if (data.footer) {
    const footer = { text: variables(data.footer, message) };
    if (data.footerIcon) footer.iconURL = data.footerIcon;
    embed.setFooter(footer);
  }
  if (data.thumbnail) embed.setThumbnail(data.thumbnail);
  if (data.image) embed.setImage(data.image);
  if (data.fields.length) {
    embed.addFields(data.fields.map(field => ({
      name: variables(field.name, message),
      value: variables(field.value, message),
      inline: field.inline
    })));
  }
  if (data.timestamp) embed.setTimestamp();
  if (preview && !title && !description && !data.fields.length && !data.image && !data.thumbnail) {
    embed.setDescription('Your embed preview will appear here. Use the buttons below to start building.');
  }
  return embed;
}

function modal(id, title, inputs) {
  const result = new ModalBuilder().setCustomId(id).setTitle(title);
  result.addComponents(...inputs.map(item => {
    const input = new TextInputBuilder()
      .setCustomId(item.id).setLabel(item.label)
      .setStyle(item.style || TextInputStyle.Short)
      .setRequired(Boolean(item.required)).setMaxLength(item.max || 4000);
    if (item.value) input.setValue(item.value);
    if (item.placeholder) input.setPlaceholder(item.placeholder);
    return new ActionRowBuilder().addComponents(input);
  }));
  return result;
}

function btn(id, label, style = ButtonStyle.Secondary, disabled = false) {
  return new ButtonBuilder().setCustomId(id).setLabel(label).setStyle(style).setDisabled(disabled);
}

function controls(id, data) {
  return [
    new ActionRowBuilder().addComponents(
      btn('keb_text_' + id, 'Text', ButtonStyle.Primary),
      btn('keb_style_' + id, 'Style'),
      btn('keb_media_' + id, 'Images'),
      btn('keb_add_' + id, 'Add Field', ButtonStyle.Success, data.fields.length >= LIMIT)
    ),
    new ActionRowBuilder().addComponents(
      btn('keb_time_' + id, data.timestamp ? 'Timestamp: On' : 'Timestamp: Off'),
      btn('keb_remove_' + id, 'Remove Last Field', ButtonStyle.Secondary, !data.fields.length),
      btn('keb_send_' + id, 'Send Embed', ButtonStyle.Success),
      btn('keb_cancel_' + id, 'Cancel', ButtonStyle.Danger)
    ),
    new ActionRowBuilder().addComponents(
      new ChannelSelectMenuBuilder().setCustomId('keb_channel_' + id)
        .setPlaceholder('Choose where to send the embed')
        .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        .setMinValues(1).setMaxValues(1)
    )
  ];
}

function intro(data, channel) {
  return [
    '**Kona Beta Embed Builder**',
    'Edit the preview with the buttons below. Changes appear here before sending.',
    '',
    '**Destination:** ' + channel.toString(),
    '**Fields:** ' + data.fields.length + '/' + LIMIT,
    '**Variables:** {user} {username} {userid} {server} {serverid} {memberCount} {channel} {bot} {date} {time}',
    '',
    'Default embed color matches Kona Beta’s dark theme (#2B2D31).'
  ].join('\n');
}

module.exports = {
  name: 'sendmessage',
  description: 'Create and send a customizable embed using an interactive editor.',
  aliases: ['sendmsg', 'embedmessage', 'embedbuilder'],

  async execute(message) {
    if (!message.guild || !message.member) return;
    if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      return message.reply('You need **Manage Messages** permission to use this command.');
    }

    const data = {
      title: '', description: '', color: THEME,
      author: '', authorIcon: '', footer: '', footerIcon: '',
      thumbnail: '', image: '', timestamp: false, fields: []
    };
    let destination = message.channel;
    const id = message.id;
    const preview = await message.reply({
      content: intro(data, destination),
      embeds: [makeEmbed(data, message, true)]
    });
    const refresh = () => preview.edit({
      content: intro(data, destination),
      embeds: [makeEmbed(data, message, true)],
      components: controls(id, data)
    });
    await refresh();

    const collector = preview.createMessageComponentCollector({
      filter: i => i.user.id === message.author.id &&
        typeof i.customId === 'string' && i.customId.endsWith(id),
      time: TIMEOUT, idle: TIMEOUT
    });
    const prefix = 'keb_modal_' + id + '_';

    const onModal = async i => {
      if (!i.isModalSubmit() || !i.customId.startsWith(prefix)) return;
      if (i.user.id !== message.author.id) {
        return i.reply({ content: 'This editor belongs to someone else.', ephemeral: true });
      }

      const kind = i.customId.slice(prefix.length);
      if (kind === 'text') {
        data.title = i.fields.getTextInputValue('title').trim();
        data.description = i.fields.getTextInputValue('description').trim();
      } else if (kind === 'style') {
        const color = i.fields.getTextInputValue('color').trim();
        const author = i.fields.getTextInputValue('author').trim();
        const authorIcon = i.fields.getTextInputValue('authorIcon').trim();
        const footer = i.fields.getTextInputValue('footer').trim();
        const footerIcon = i.fields.getTextInputValue('footerIcon').trim();
        if (color && !/^#?[0-9a-fA-F]{6}$/.test(color)) {
          return i.reply({ content: 'Use a six-digit hex color, such as #5865F2.', ephemeral: true });
        }
        if (!isUrl(authorIcon) || !isUrl(footerIcon)) {
          return i.reply({ content: 'Icon links must be valid HTTP or HTTPS URLs.', ephemeral: true });
        }
        data.color = color ? parseInt(color.replace('#', ''), 16) : THEME;
        Object.assign(data, { author, authorIcon, footer, footerIcon });
      } else if (kind === 'media') {
        const thumbnail = i.fields.getTextInputValue('thumbnail').trim();
        const image = i.fields.getTextInputValue('image').trim();
        if (!isUrl(thumbnail) || !isUrl(image)) {
          return i.reply({ content: 'Image links must be valid HTTP or HTTPS URLs.', ephemeral: true });
        }
        Object.assign(data, { thumbnail, image });
      } else if (kind === 'field') {
        const name = i.fields.getTextInputValue('fieldName').trim();
        const value = i.fields.getTextInputValue('fieldValue').trim();
        const inline = i.fields.getTextInputValue('inline').trim().toLowerCase();
        if (!name || !value) return i.reply({ content: 'Field name and value are required.', ephemeral: true });
        if (data.fields.length >= LIMIT) return i.reply({ content: 'Discord allows up to 25 fields.', ephemeral: true });
        data.fields.push({ name, value, inline: inline === 'yes' || inline === 'true' });
      }

      try {
        await i.reply({ content: 'Preview updated.', ephemeral: true });
        await refresh();
      } catch (error) {
        console.error('[sendmessage] Preview update failed:', error);
      }
    };

    message.client.on(Events.InteractionCreate, onModal);

    collector.on('collect', async i => {
      collector.resetTimer();
      const customId = i.customId;

      if (customId === 'keb_text_' + id) {
        return i.showModal(modal(prefix + 'text', 'Edit Embed Text', [
          { id: 'title', label: 'Embed title', value: data.title, max: 256 },
          { id: 'description', label: 'Embed description', value: data.description, style: TextInputStyle.Paragraph, max: 4000 }
        ]));
      }
      if (customId === 'keb_style_' + id) {
        return i.showModal(modal(prefix + 'style', 'Edit Embed Style', [
          { id: 'color', label: 'Hex color (blank = Kona theme)', value: data.color.toString(16).padStart(6, '0'), max: 7 },
          { id: 'author', label: 'Author name', value: data.author, max: 256 },
          { id: 'authorIcon', label: 'Author icon URL', value: data.authorIcon, max: 400 },
          { id: 'footer', label: 'Footer text', value: data.footer, max: 2048 },
          { id: 'footerIcon', label: 'Footer icon URL', value: data.footerIcon, max: 400 }
        ]));
      }
      if (customId === 'keb_media_' + id) {
        return i.showModal(modal(prefix + 'media', 'Edit Embed Images', [
          { id: 'thumbnail', label: 'Thumbnail URL', value: data.thumbnail, max: 400 },
          { id: 'image', label: 'Large image URL', value: data.image, max: 400 }
        ]));
      }
      if (customId === 'keb_add_' + id) {
        return i.showModal(modal(prefix + 'field', 'Add Embed Field', [
          { id: 'fieldName', label: 'Field name', required: true, max: 256 },
          { id: 'fieldValue', label: 'Field value', style: TextInputStyle.Paragraph, required: true, max: 1024 },
          { id: 'inline', label: 'Inline? Type yes or no', placeholder: 'no', max: 3 }
        ]));
      }
      if (customId === 'keb_time_' + id) {
        data.timestamp = !data.timestamp;
        await i.deferUpdate();
        return refresh();
      }
      if (customId === 'keb_remove_' + id) {
        data.fields.pop();
        await i.deferUpdate();
        return refresh();
      }
      if (customId === 'keb_channel_' + id) {
        const channel = await message.guild.channels.fetch(i.values[0]).catch(() => null);
        if (!channel || !channel.isTextBased() || !channel.send) {
          return i.reply({ content: 'That channel cannot receive messages.', ephemeral: true });
        }
        destination = channel;
        await i.deferUpdate();
        return refresh();
      }
      if (customId === 'keb_send_' + id) {
        const hasContent = Boolean(data.title || data.description || data.fields.length ||
          data.image || data.thumbnail || data.author || data.footer);
        if (!hasContent) return i.reply({ content: 'Add text, a field, or an image before sending.', ephemeral: true });

        const me = message.guild.members.me;
        const perms = me && destination.permissionsFor(me);
        if (!perms || !perms.has([PermissionFlagsBits.SendMessages, PermissionFlagsBits.EmbedLinks])) {
          return i.reply({
            content: 'I need **Send Messages** and **Embed Links** permissions in ' + destination.toString() + '.',
            ephemeral: true
          });
        }
        try {
          await destination.send({ embeds: [makeEmbed(data, message)], allowedMentions: { parse: [] } });
          await i.update({ content: '**Embed sent successfully** to ' + destination.toString() + '.', embeds: [], components: [] });
          collector.stop('sent');
        } catch (error) {
          console.error('[sendmessage] Send failed:', error);
          return i.reply({ content: 'I could not send the embed. Check my channel permissions and try again.', ephemeral: true });
        }
      }
      if (customId === 'keb_cancel_' + id) {
        await i.update({ content: 'Embed builder cancelled.', embeds: [], components: [] });
        collector.stop('cancelled');
      }
    });

    collector.on('end', async (_, reason) => {
      message.client.removeListener(Events.InteractionCreate, onModal);
      if (reason === 'sent' || reason === 'cancelled') return;
      await preview.edit({
        content: 'Embed editor expired. Run the command again to create another embed.',
        embeds: [], components: []
      }).catch(() => {});
    });
  }
};
