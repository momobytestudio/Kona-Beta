// © Author: itsfizys
// https://discord.gg/aerox



const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    SectionBuilder,
    ThumbnailBuilder,
    MediaGalleryBuilder,
    MediaGalleryItemBuilder,
    MessageFlags
} = require('discord.js');
const { WelcomeConfig, GuildConfig } = require('../data/models');
const { replaceMessageVariables } = require('../lib/messageVariables');
const { renderWelcomeTemplate } = require('../lib/welcomeTemplate');

const guildConfigCache = new Map();
const welcomeConfigCache = new Map();
const CACHE_TTL = 5000;

async function getGuildConfig(guildId) {
    const cached = guildConfigCache.get(guildId);
    if (cached && Date.now() - cached.ts < CACHE_TTL) return cached.val;
    const val = await GuildConfig.findOne({ where: { guildId } });
    guildConfigCache.set(guildId, { val, ts: Date.now() });
    return val;
}

async function getWelcomeConfig(guildId) {
    const cached = welcomeConfigCache.get(guildId);
    if (cached && Date.now() - cached.ts < CACHE_TTL) return cached.val;
    const val = await WelcomeConfig.findOne({ where: { guildId } });
    welcomeConfigCache.set(guildId, { val, ts: Date.now() });
    return val;
}

function replacePlaceholders(text, member, channel) {
    return replaceMessageVariables(text, { member, guild: member.guild, channel, client: member.client });
}

module.exports = {
    name: 'welcomeEvent',

    async init(client) {
        client.on('guildMemberAdd', async (member) => {
            try {
                const guildConfig = await getGuildConfig(member.guild.id);
                if (!guildConfig || !guildConfig.welcomeInOn) return;

                const config = await getWelcomeConfig(member.guild.id);
                if (!config || !config.channelId) return;

                const channel = member.guild.channels.cache.get(config.channelId);
                if (!channel) return;

                if (config.type === 'template') {
                    await channel.send({ ...renderWelcomeTemplate(config.message, { member, guild: member.guild, channel, client: member.client }), allowedMentions: { users: [member.id] } });
                    return;
                }

                if (config.type === 'simple') {
                    if (!config.message) return;

                    const message = replacePlaceholders(config.message, member, channel);
                    await channel.send({ content: message });
                } else {
                    const container = new ContainerBuilder();

                    if (config.color) {
                        container.setAccentColor(config.color);
                    }

                    const title = replacePlaceholders(config.title || 'Welcome', member);
                    container.addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(`### ${title}`)
                    );

                    container.addSeparatorComponents(
                        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
                    );

                    const description = replacePlaceholders(config.description || `Welcome to ${member.guild.name}!`, member);
                    const thumbnailUrl = replacePlaceholders(config.thumbnailUrl, member, channel);

                    if (thumbnailUrl) {
                        const section = new SectionBuilder()
                            .addTextDisplayComponents(
                                new TextDisplayBuilder().setContent(description)
                            )
                            .setThumbnailAccessory(
                                new ThumbnailBuilder().setURL(thumbnailUrl)
                            );
                        container.addSectionComponents(section);
                    } else {
                        container.addTextDisplayComponents(
                            new TextDisplayBuilder().setContent(description)
                        );
                    }

                    const imageUrl = replacePlaceholders(config.imageUrl, member, channel);
                    if (imageUrl) {
                        container.addSeparatorComponents(
                            new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
                        );
                        container.addMediaGalleryComponents(
                            new MediaGalleryBuilder().addItems(
                                new MediaGalleryItemBuilder().setURL(imageUrl)
                            )
                        );
                    }

                    await channel.send({
                        components: [container],
                        flags: MessageFlags.IsComponentsV2
                    });
                }
            } catch (error) {
                console.error('Welcome event error:', error);
            }
        });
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