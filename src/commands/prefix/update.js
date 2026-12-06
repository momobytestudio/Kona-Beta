const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    MediaGalleryBuilder,
    MediaGalleryItemBuilder,
    MessageFlags
} = require('discord.js');
const config = require('../../config');
const models = require('../../data/models');

function parseUpdateInput(input) {
    const quoted = input.match(/^["']([\\s\\S]+?)["'](?:\\s+(https?:\\/\\/\\S+))?$/);
    if (quoted) return { text: quoted[1].trim(), imageUrl: quoted[2] || null };

    const urlMatch = input.match(/(?:^|\\s)(https?:\\/\\/\\S+)$/);
    if (urlMatch) {
        return {
            text: input.slice(0, urlMatch.index).trim(),
            imageUrl: urlMatch[1]
        };
    }

    return { text: input.trim(), imageUrl: null };
}

function isHttpUrl(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
        return false;
    }
}

function createUpdateContainer(updates) {
    const container = new ContainerBuilder()
        .setAccentColor(0x5B92D3)
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent('## Kona • What’s New')
        )
        .addSeparatorComponents(
            new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
        );

    if (!updates.length) {
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent('There are no updates yet. Check back later!')
        );
    } else {
        for (let index = 0; index < updates.length; index++) {
            const update = updates[index];
            const timestamp = Math.floor(new Date(update.createdAt).getTime() / 1000);
            const body = update.content.length > 1500
                ? update.content.slice(0, 1497) + '...'
                : update.content;

            container.addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    `### Update #${update.id} • <t:${timestamp}:R>\\n${body}`
                )
            );

            if (update.imageUrl && isHttpUrl(update.imageUrl)) {
                container.addMediaGalleryComponents(
                    new MediaGalleryBuilder().addItems(
                        new MediaGalleryItemBuilder()
                            .setURL(update.imageUrl)
                            .setDescription('Kona update image')
                    )
                );
            }

            if (index < updates.length - 1) {
                container.addSeparatorComponents(
                    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
                );
            }
        }
    }

    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
    ).addTextDisplayComponents(
        new TextDisplayBuilder().setContent('-# Showing the 3 latest updates • Kona')
    );

    return container;
}

module.exports = {
    name: 'update',
    description: 'View the latest Kona updates or add a new one',

    async execute(message, args) {
        await models.dbReady;

        const subcommand = (args[0] || '').toLowerCase();

        if (subcommand === 'add') {
            if (message.author.id !== config.OWNER_ID) {
                return message.reply('Only the bot owner can publish Kona updates.');
            }

            const input = args.slice(1).join(' ').trim();
            if (!input) {
                return message.reply({
                    content: 'Usage: `.update add "Your update message" [image URL]`\\nYou can also attach an image from your gallery.'
                });
            }

            const parsed = parseUpdateInput(input);
            if (!parsed.text) {
                return message.reply('Please provide the update text inside quotation marks.');
            }

            if (parsed.text.length > 3500) {
                return message.reply('Update text is too long. Please keep it under 3,500 characters.');
            }

            const imageAttachment = message.attachments.find(file => file.contentType?.startsWith('image/'));
            const imageUrl = imageAttachment?.url || parsed.imageUrl;

            if (parsed.imageUrl && !isHttpUrl(parsed.imageUrl)) {
                return message.reply('That image link is invalid. Please use a direct HTTP or HTTPS image URL.');
            }

            await models.KonaUpdate.create({
                content: parsed.text,
                imageUrl: imageUrl || null,
                createdBy: message.author.id
            });

            return message.reply('Kona update saved! Anyone can now run `.update` to view it.');
        }

        if (subcommand && subcommand !== 'list') {
            return message.reply('Use `.update` to view the latest updates or `.update add "message"` to publish one.');
        }

        const updates = await models.KonaUpdate.findAll({
            order: [['createdAt', 'DESC']],
            limit: 3
        });

        return message.reply({
            components: [createUpdateContainer(updates)],
            flags: MessageFlags.IsComponentsV2,
            allowedMentions: { parse: [] }
        });
    }
};
