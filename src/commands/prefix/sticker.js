const {
    ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize,
    MessageFlags, PermissionFlagsBits
} = require('discord.js');

const MAX_STICKER_BYTES = 512 * 1024;
const IMAGE_TYPES = new Set(['image/png', 'image/apng']);
const URL_RE = /^https:\/\//i;

function card(title, body) {
    const view = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`**${title}**`))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('-# Kona'));
    return { components: [view], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

function safeName(value) {
    return String(value || 'kona_sticker').toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/^_+|_+$/g, '').slice(0, 30) || 'kona_sticker';
}

async function readBounded(response) {
    if (!response.body) throw new Error('The image response was empty.');
    const reader = response.body.getReader();
    const chunks = [];
    let total = 0;
    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > MAX_STICKER_BYTES) {
            await reader.cancel().catch(() => {});
            throw new Error('Discord stickers must be 512 KB or smaller.');
        }
        chunks.push(Buffer.from(value));
    }
    return Buffer.concat(chunks, total);
}

function validPublicUrl(raw) {
    if (!URL_RE.test(raw)) return false;
    try {
        const url = new URL(raw);
        const host = url.hostname.toLowerCase();
        if (['localhost', '127.0.0.1', '::1'].includes(host) || host.endsWith('.local')) return false;
        if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) return false;
        return true;
    } catch { return false; }
}

async function getSource(message, suppliedUrl) {
    if (suppliedUrl) {
        if (!validPublicUrl(suppliedUrl)) throw new Error('Use a valid public HTTPS image URL.');
        const response = await fetch(suppliedUrl, { redirect: 'error', signal: AbortSignal.timeout(12000) });
        if (!response.ok) throw new Error(`Image download failed (HTTP ${response.status}).`);
        const type = (response.headers.get('content-type') || '').split(';')[0].toLowerCase();
        const length = Number(response.headers.get('content-length') || 0);
        if (length > MAX_STICKER_BYTES) throw new Error('Discord stickers must be 512 KB or smaller.');
        if (!IMAGE_TYPES.has(type)) {
            if (type === 'image/gif') throw new Error('Discord server stickers do not accept GIF files. Upload an APNG version for animation, or a PNG for a static sticker.');
            throw new Error('Use a PNG or APNG image. GIF, JPEG and other formats are not accepted as native server stickers.');
        }
        const buffer = await readBounded(response);
        if (!buffer.length || buffer.length > MAX_STICKER_BYTES) throw new Error('The image is empty or exceeds Discord’s 512 KB sticker limit.');
        return { buffer, type, filename: type === 'image/apng' ? 'sticker.apng' : 'sticker.png' };
    }

    let sourceMessage = message;
    if (message.reference?.messageId) {
        sourceMessage = await message.channel.messages.fetch(message.reference.messageId).catch(() => null) || message;
    }
    const attachment = sourceMessage.attachments.find(a => IMAGE_TYPES.has((a.contentType || '').toLowerCase()) || /\.(png|apng|gif)$/i.test(a.name || ''));
    if (!attachment) throw new Error('Attach a PNG/APNG, reply to a message containing one, or provide a public HTTPS image link.');
    if ((attachment.size || 0) > MAX_STICKER_BYTES) throw new Error('Discord stickers must be 512 KB or smaller.');
    const type = (attachment.contentType || '').toLowerCase();
    if (type === 'image/gif' || /\.gif$/i.test(attachment.name || '')) {
        throw new Error('Discord server stickers do not accept GIF files. Upload an APNG version for animation, or a PNG for a static sticker.');
    }
    if (type && !IMAGE_TYPES.has(type) && !/\.(png|apng)$/i.test(attachment.name || '')) {
        throw new Error('Use a PNG or APNG image for server stickers.');
    }
    const response = await fetch(attachment.url, { redirect: 'error', signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('Could not download the attached image.');
    const buffer = await readBounded(response);
    if (!buffer.length || buffer.length > MAX_STICKER_BYTES) throw new Error('Discord stickers must be 512 KB or smaller.');
    return { buffer, type: type || 'image/png', filename: /\.apng$/i.test(attachment.name || '') ? 'sticker.apng' : 'sticker.png' };
}

module.exports = {
    name: 'sticker',
    aliases: ['stickers'],
    description: 'Add or remove server stickers',
    category: 'general',
    async execute(message, args = []) {
        if (!message.guild) return message.reply(card('Server Stickers', '> This command can only be used inside a server.'));
        const sub = (args[0] || '').toLowerCase();
        const member = message.member;
        const me = message.guild.members.me;
        if (!member?.permissions.has(PermissionFlagsBits.ManageGuildExpressions)) {
            return message.reply(card('Server Stickers', '> You need **Manage Expressions** permission to manage stickers.'));
        }
        if (!me?.permissions.has(PermissionFlagsBits.ManageGuildExpressions)) {
            return message.reply(card('Server Stickers', '> I need **Manage Expressions** permission to manage stickers.'));
        }

        if (sub === 'remove' || sub === 'delete') {
            const identifier = args[1];
            if (!identifier) return message.reply(card('Remove Sticker', '> Usage: `sticker remove <name-or-id>`.'));
            const stickers = await message.guild.stickers.fetch().catch(() => message.guild.stickers.cache);
            const sticker = stickers.find(s => s.id === identifier || s.name.toLowerCase() === identifier.toLowerCase());
            if (!sticker) return message.reply(card('Remove Sticker', '> I could not find that sticker in this server.'));
            try {
                await sticker.delete(`Removed by ${message.author.tag}`);
                return message.reply(card('Remove Sticker', `> Successfully removed **${sticker.name}**.`));
            } catch (error) {
                return message.reply(card('Remove Sticker', `> Could not remove the sticker: ${error.code === 50013 ? 'missing permissions' : 'Discord rejected the request'}.`));
            }
        }

        if (sub !== 'add' && sub !== 'create') {
            return message.reply(card('Server Stickers', '> Use `sticker add <name> <https-image-url>`, attach an image, or reply to an image with `sticker add <name>`.\n> Remove one with `sticker remove <name-or-id>`.'));
        }

        const suppliedUrl = args.find(value => /^https:\/\//i.test(value));
        const nameArg = args.slice(1).find(value => value !== suppliedUrl);
        const name = safeName(nameArg || 'kona_sticker');
        try {
            const source = await getSource(message, suppliedUrl);
            const created = await message.guild.stickers.create({
                file: { attachment: source.buffer, name: source.filename },
                name,
                description: `Added by ${message.author.username}`.slice(0, 100),
                tags: '✨'
            }, `Added by ${message.author.tag}`);
            return message.reply(card('Sticker Added', `> Successfully added **${created.name}** to this server.\n> ID: \`${created.id}\``));
        } catch (error) {
            const reason = error.code === 30039 ? 'This server has reached its sticker limit.'
                : error.code === 50013 ? 'I am missing permission to manage stickers.'
                : error.code === 50035 ? 'Discord rejected the image format or sticker metadata.'
                : error.message || 'Unknown error.';
            return message.reply(card('Sticker Add Failed', `> ${reason}`));
        }
    }
};
