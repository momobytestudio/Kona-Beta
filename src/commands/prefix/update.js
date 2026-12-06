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

function parseUpdateInput(input) {
    const quoted = input.match(/^["']([\s\S]+?)["'](?:\s+(https?:\/\/\S+))?$/);
    if (quoted) {
        return { text: quoted[1].trim(), imageUrl: quoted[2] || null };
    }

    const urlMatch = input.match(/(?:^|\s)(https?:\/\/\S+)$/);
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

module.exports = {
    name: 'update',
    description: 'Post an official Kona update announcement',
    ownerOnly: true,

    async execute(message, args) {
        if (message.author.id !== config.OWNER_ID) return;

        const subcommand = (args[0] || '').toLowerCase();
        if (subcommand !== 'add') {
            return message.reply({
                content: '**Usage:** ".update add \\"Your update message\\" [image URL]"\\nYou can also attach an image from your gallery to the command message.'
            });
        }

        const input = args.slice(1).join(' ').trim();
        if (!input) {
            return message.reply({
                content: '**Usage:** ".update add \\"Your update message\\" [image URL]"\\nAttach an image from your gallery if you want to include one.'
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

        const container = new ContainerBuilder()
            .setAccentColor(0x5B92D3)
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent('## Kona Update')
            )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(parsed.text)
            );

        if (imageUrl) {
            container.addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
            );
            container.addMediaGalleryComponents(
                new MediaGalleryBuilder().addItems(
                    new MediaGalleryItemBuilder()
                        .setURL(imageUrl)
                        .setDescription('Kona update image')
                )
            );
        }

        container.addSeparatorComponents(
            new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
        ).addTextDisplayComponents(
            new TextDisplayBuilder().setContent('-# Kona • Official Updates')
        );

        try {
            await message.channel.send({
                components: [container],
                flags: MessageFlags.IsComponentsV2,
                allowedMentions: { parse: [] }
            });
            await message.react('✅').catch(() => {});
        } catch (error) {
            console.error('[UPDATE] Failed to post announcement:', error);
            return message.reply('I could not post the update here. Please check Kona\'s channel permissions.');
        }
    }
};
