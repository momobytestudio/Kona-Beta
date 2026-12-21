// © Author: itsfizys
// https://discord.gg/aerox

const {
    PermissionsBitField, ContainerBuilder, TextDisplayBuilder, SeparatorBuilder,
    SeparatorSpacingSize, ActionRowBuilder, StringSelectMenuBuilder,
    StringSelectMenuOptionBuilder, SectionBuilder, ThumbnailBuilder,
    MessageFlags, MediaGalleryBuilder, MediaGalleryItemBuilder
} = require('discord.js');
const { TicketConfig, TicketCategory } = require('../../../data/models');
const { replaceMessageVariables } = require('../../../lib/messageVariables');
const { toComponentEmoji } = require('../../../lib/emojiUtils');
const { getMessageConfig, buildMessagePayload } = require('../../../lib/createEmbedConfig');

function reply(ctx, text) {
    const container = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(text));
    const opts = { components: [container], flags: MessageFlags.IsComponentsV2 };
    return ctx.deferred ? ctx.editReply(opts) : ctx.reply(opts);
}

module.exports = {
    async execute(interactionOrMessage) {
        const guild = interactionOrMessage.guild;
        const member = interactionOrMessage.member;

        if (!member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return reply(interactionOrMessage, 'You need **Administrator** permission.');
        }

        const config = await TicketConfig.findOne({ where: { guildId: guild.id } });
        if (!config) return reply(interactionOrMessage, 'Ticket system is not configured. Use `ticket setup` first.');

        const categories = await TicketCategory.findAll({ where: { guildId: guild.id } });
        categories.sort((a, b) => (Number(a.sortOrder) || Number(a.id)) - (Number(b.sortOrder) || Number(b.id)));
        if (categories.length === 0) return reply(interactionOrMessage, 'No ticket categories found. Please run setup again.');

        try {
            const webConfig = await getMessageConfig(guild.id, 'ticket');
            const panelChannelId = webConfig?.enabled && webConfig.channel_id ? webConfig.channel_id : config.panelChannelId;
            const panelChannel = await guild.channels.fetch(panelChannelId).catch(() => null);
            if (!panelChannel) return reply(interactionOrMessage, 'Panel channel not found. Please reconfigure.');

            const panelContainer = new ContainerBuilder();
            if (config.panelColor) panelContainer.setAccentColor(config.panelColor);

            const variables = { guild, channel: panelChannel, client: guild.client };
            const title = replaceMessageVariables(config.panelTitle || 'Support Tickets', variables);
            const description = replaceMessageVariables(config.panelDescription || '', variables);
            const titleContent = `**${title}**${description ? '\n' + description : ''}`;
            const thumbnailURL = config.panelThumbnail ? replaceMessageVariables(config.panelThumbnail, variables) : guild.iconURL({ dynamic: true, size: 256 }) || null;

            if (thumbnailURL) {
                panelContainer.addSectionComponents(
                    new SectionBuilder()
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent(titleContent))
                        .setThumbnailAccessory(new ThumbnailBuilder().setURL(thumbnailURL))
                );
            } else {
                panelContainer.addTextDisplayComponents(new TextDisplayBuilder().setContent(titleContent));
            }

            panelContainer.addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true));

            if (config.panelImage) {
                try {
                    panelContainer.addMediaGalleryComponents(
                        new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(replaceMessageVariables(config.panelImage, variables)).setDescription('Support System'))
                    );
                    panelContainer.addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true));
                } catch {}
            }

            const options = categories.map(cat => {
                const opt = new StringSelectMenuOptionBuilder()
                     .setLabel(replaceMessageVariables(cat.categoryName, { guild, channel: panelChannel, client: guild.client }).substring(0, 25))
                    .setValue(cat.categoryName);
                if (cat.description) opt.setDescription(replaceMessageVariables(cat.description, { guild, channel: panelChannel, client: guild.client }).substring(0, 100));
                const componentEmoji = toComponentEmoji(cat.emoji);
                if (componentEmoji) opt.setEmoji(componentEmoji);
                return opt;
            });

            const ticketSelectRow = new ActionRowBuilder().addComponents(
                new StringSelectMenuBuilder().setCustomId('create_ticket').setPlaceholder(replaceMessageVariables(config.panelPlaceholder || 'Select a category to create a ticket...', variables)).setMaxValues(1).addOptions(options)
            );

            if (webConfig?.enabled) {
                const customPayload = buildMessagePayload(webConfig, { guild, channel: panelChannel });
                if (!customPayload) return reply(interactionOrMessage, 'The Create Embed ticket panel has no valid message content.');
                customPayload.components = [...(customPayload.components || []), ticketSelectRow];
                if (config.panelMessageId) {
                    try {
                        const oldMsg = await panelChannel.messages.fetch(config.panelMessageId);
                        if (oldMsg) await oldMsg.delete();
                    } catch {}
                }
                const panelMsg = await panelChannel.send(customPayload);
                config.panelMessageId = panelMsg.id;
                await config.save();
                return reply(interactionOrMessage, 'Ticket panel sent using the saved Create Embed design.');
            }

            panelContainer.addActionRowComponents(ticketSelectRow);

            if (config.panelMessageId) {
                try {
                    const oldMsg = await panelChannel.messages.fetch(config.panelMessageId);
                    if (oldMsg) await oldMsg.delete();
                } catch {}
            }

            const panelMsg = await panelChannel.send({ components: [panelContainer], flags: MessageFlags.IsComponentsV2 });
            config.panelMessageId = panelMsg.id;
            await config.save();
            return reply(interactionOrMessage, 'Ticket panel sent successfully.');
        } catch (error) {
            console.error('Panel send error:', error);
            return reply(interactionOrMessage, `Failed to send ticket panel: ${error.message}`);
        }
    }
};

/**
 * Project: Melon
 * Author: itsfizys (Aegis)
 * Organization: AeroX Development
 * GitHub: https://github.com/itsfizys
 * License: Custom
 * © 2026 AeroX Development. All rights reserved.
 */