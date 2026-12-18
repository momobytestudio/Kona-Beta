const {
    ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize,
    MessageFlags, PermissionFlagsBits
} = require('discord.js');
const { createCanvas, loadImage } = require('@napi-rs/canvas');

const MAX_STICKER_BYTES = 512 * 1024;
const IMAGE_TYPES = new Set(['image/png', 'image/apng', 'image/gif']);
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

function detectImageType(buffer, declaredType = '') {
    if (buffer.subarray(0, 6).toString('ascii').match(/^GIF8[79]a$/)) return 'image/gif';
    if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
        return declaredType === 'image/apng' ? 'image/apng' : 'image/png';
    }
    return declaredType;
}

async function normalizeImage(buffer, type) {
    if (type !== 'image/gif') return { buffer, type, filename: type === 'image/apng' ? 'sticker.apng' : 'sticker.png' };
    const image = await loadImage(buffer);
    if (!image.width || !image.height) throw new Error('The GIF could not be decoded.');
    const canvas = createCanvas(320, 320);
    const context = canvas.getContext('2d');
    const scale = Math.min(320 / image.width, 320 / image.height);
    const width = Math.round(image.width * scale);
    const height = Math.round(image.height * scale);
    context.drawImage(image, Math.round((320 - width) / 2), Math.round((320 - height) / 2), width, height);
    return { buffer: canvas.toBuffer('image/png'), type: 'image/png', filename: 'sticker.png' };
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
        if (!IMAGE_TYPES.has(type)) throw new Error('Use a PNG, APNG or GIF image.');
        const buffer = await readBounded(response);
        if (!buffer.length || buffer.length > MAX_STICKER_BYTES) throw new Error('The image is empty or exceeds Discord’s 512 KB sticker limit.');
        const actualType = detectImageType(buffer, type);
        if (!IMAGE_TYPES.has(actualType)) throw new Error('The downloaded file is not a valid PNG, APNG or GIF image.');
        return normalizeImage(buffer, actualType);
    }

    let sourceMessage = message;
    if (message.reference?.messageId) {
        sourceMessage = await message.channel.messages.fetch(message.reference.messageId).catch(() => null) || message;
    }
    const attachment = sourceMessage.attachments.find(a => IMAGE_TYPES.has((a.contentType || '').toLowerCase()) || /\.(png|apng|gif)$/i.test(a.name || ''));
    if (!attachment) throw new Error('Attach a PNG/APNG/GIF, reply to a message containing one, or provide a public HTTPS image link.');
    if ((attachment.size || 0) > MAX_STICKER_BYTES) throw new Error('Discord stickers must be 512 KB or smaller.');
    const type = (attachment.contentType || '').toLowerCase();
    if (type === 'image/gif' || /\.gif$/i.test(attachment.name || '')) {
        throw new Error('GIFs are converted to a static sticker using their first frame. APNG files retain animation.');
    }
    if (type && !IMAGE_TYPES.has(type) && !/\.(png|apng)$/i.test(attachment.name || '')) {
        throw new Error('Use a PNG, APNG or GIF image for server stickers.');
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
