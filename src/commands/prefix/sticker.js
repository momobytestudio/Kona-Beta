const {
    ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize,
    MessageFlags, PermissionFlagsBits
} = require('discord.js');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const dns = require('node:dns/promises');
const net = require('node:net');
const https = require('node:https');
const { Readable } = require('node:stream');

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
        return buffer.indexOf(Buffer.from('acTL')) !== -1 ? 'image/apng' : 'image/png';
    }
    return declaredType;
}

async function normalizeImage(buffer, type) {
    if (type === 'image/apng') {
        if (buffer.length < 24 || buffer.readUInt32BE(16) !== 320 || buffer.readUInt32BE(20) !== 320) {
            throw new Error('Animated APNG stickers must already be exactly 320×320 pixels.');
        }
        return { buffer, type, filename: 'sticker.apng' };
    }
    const image = await loadImage(buffer);
    if (!image.width || !image.height) throw new Error('The image could not be decoded.');
    if (image.width > 4096 || image.height > 4096 || image.width * image.height > 16000000) throw new Error('The image dimensions are too large to process safely.');
    const canvas = createCanvas(320, 320);
    const context = canvas.getContext('2d');
    const scale = Math.min(320 / image.width, 320 / image.height);
    const width = Math.round(image.width * scale);
    const height = Math.round(image.height * scale);
    context.drawImage(image, Math.round((320 - width) / 2), Math.round((320 - height) / 2), width, height);
    return { buffer: canvas.toBuffer('image/png'), type: 'image/png', filename: 'sticker.png', convertedFromGif: type === 'image/gif' };
}

function isPrivateAddress(address) {
    if (net.isIPv4(address)) {
        const p = address.split('.').map(Number);
        return p[0] === 0 || p[0] === 10 || p[0] === 127 || (p[0] === 169 && p[1] === 254) ||
            (p[0] === 172 && p[1] >= 16 && p[1] <= 31) || (p[0] === 192 && p[1] === 168) ||
            (p[0] === 100 && p[1] >= 64 && p[1] <= 127) || p[0] >= 224;
    }
    const ip = address.toLowerCase().split('%')[0];
    // Only globally-routable IPv6 unicast (2000::/3) is allowed. This also
    // rejects loopback, link-local, ULA, multicast, IPv4-mapped, and other
    // special-use ranges instead of trying to enumerate each one.
    const firstHextet = Number.parseInt(ip.split(':')[0] || '0', 16);
    if (firstHextet < 0x2000 || firstHextet > 0x3fff) return true;
    if (ip.startsWith('2001:db8:') || ip.startsWith('2001:0:')) return true;
    return false;
}

async function resolvePublicUrl(raw) {
    if (!URL_RE.test(raw)) return null;
    try {
        const url = new URL(raw);
        if (url.username || url.password || (url.port && url.port !== '443')) return null;
        const host = url.hostname.replace(/^\\[|\\]$/g, '').toLowerCase();
        if (host === 'localhost' || host.endsWith('.local')) return null;
        const addresses = net.isIP(host)
            ? [{ address: host, family: net.isIP(host) }]
            : await dns.lookup(host, { all: true, verbatim: true });
        if (!addresses.length || addresses.some(item => isPrivateAddress(item.address))) return null;
        return { url, host, addresses };
    } catch { return null; }
}

async function fetchPublicImage(raw) {
    const resolved = await resolvePublicUrl(raw);
    if (!resolved) throw new Error('Use a valid public HTTPS image URL.');
    const { url, host, addresses } = resolved;
    const response = await new Promise((resolve, reject) => {
        const request = https.request({
            protocol: 'https:',
            hostname: host,
            port: 443,
            path: url.pathname + url.search,
            method: 'GET',
            headers: { accept: 'image/png,image/apng,image/gif' },
            servername: net.isIP(host) ? undefined : host,
            lookup: (_hostname, options, callback) => {
                if (options?.all) {
                    callback(null, addresses.map(item => ({ address: item.address, family: item.family || net.isIP(item.address) })));
                } else {
                    callback(null, addresses[0].address, addresses[0].family || net.isIP(addresses[0].address));
                }
            }
        }, resolve);
        request.setTimeout(12000, () => request.destroy(new Error('The image download timed out.')));
        request.on('error', reject);
        request.end();
    });
    return {
        ok: response.statusCode >= 200 && response.statusCode < 300,
        status: response.statusCode,
        headers: { get: name => response.headers[String(name).toLowerCase()] ?? null },
        body: Readable.toWeb(response)
    };
}

async function getSource(message, suppliedUrl) {
    if (suppliedUrl) {
        const response = await fetchPublicImage(suppliedUrl);
        if (!response.ok) throw new Error(`Image download failed (HTTP ${response.status}).`);
        const type = (response.headers.get('content-type') || '').split(';')[0].toLowerCase();
        const length = Number(response.headers.get('content-length') || 0);
        if (length > MAX_STICKER_BYTES) throw new Error('Discord stickers must be 512 KB or smaller.');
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
    const response = await fetch(attachment.url, { redirect: 'error', signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('Could not download the attached image.');
    const buffer = await readBounded(response);
    if (!buffer.length || buffer.length > MAX_STICKER_BYTES) throw new Error('Discord stickers must be 512 KB or smaller.');
    const filenameType = /\.gif$/i.test(attachment.name || '') ? 'image/gif' : /\.apng$/i.test(attachment.name || '') ? 'image/apng' : 'image/png';
    const actualType = detectImageType(buffer, IMAGE_TYPES.has(type) ? type : filenameType);
    if (!IMAGE_TYPES.has(actualType)) throw new Error('Use a valid PNG, APNG or GIF image.');
    return normalizeImage(buffer, actualType);
}

module.exports = {
    name: 'sticker',
    aliases: ['stickers'],
    description: 'Add or remove server stickers',
    category: 'general',
    async execute(message, args = []) {
        if (!message.guild) return message.reply(card('Server Stickers', '> ' + (message.t?.('stickerGuildOnly') || 'This command can only be used inside a server.')));
        const sub = (args[0] || '').toLowerCase();
        const member = message.member;
        const me = message.guild.members.me;
        if (!member?.permissions.has(PermissionFlagsBits.ManageGuildExpressions)) {
            return message.reply(card('Server Stickers', '> ' + (message.t?.('stickerUserPermission') || 'You need Manage Expressions permission to manage stickers.')));
        }
        if (!me?.permissions.has(PermissionFlagsBits.ManageGuildExpressions)) {
            return message.reply(card('Server Stickers', '> ' + (message.t?.('stickerBotPermission') || 'I need Manage Expressions permission to manage stickers.')));
        }

        if (sub === 'remove' || sub === 'delete') {
            const identifier = args[1];
            if (!identifier) return message.reply(card('Remove Sticker', '> ' + (message.t?.('stickerRemoveUsage') || 'Usage: sticker remove <name-or-id>.')));
            const stickers = await message.guild.stickers.fetch().catch(() => message.guild.stickers.cache);
            const sticker = stickers.find(s => s.id === identifier || s.name.toLowerCase() === identifier.toLowerCase());
            if (!sticker) return message.reply(card('Remove Sticker', '> ' + (message.t?.('stickerNotFound') || 'I could not find that sticker in this server.')));
            try {
                await sticker.delete(`Removed by ${message.author.tag}`);
                return message.reply(card('Remove Sticker', '> ' + (message.t?.('stickerRemoved', { name: sticker.name }) || `Successfully removed **${sticker.name}**.`)));
            } catch (error) {
                return message.reply(card('Remove Sticker', `> Could not remove the sticker: ${error.code === 50013 ? 'missing permissions' : 'Discord rejected the request'}.`));
            }
        }

        if (sub !== 'add' && sub !== 'create') {
            return message.reply(card('Server Stickers', '> ' + (message.t?.('stickerHelp') || 'Use sticker add <name> <https-image-url>, attach an image, or reply to an image with sticker add <name>.')));
        }

        const suppliedUrl = args.find(value => /^https:\/\//i.test(value));
        const nameArg = args.slice(1).find(value => value !== suppliedUrl);
        const name = safeName(nameArg || 'kona_sticker');
        try {
            const source = await getSource(message, suppliedUrl);
            if (!source.buffer.length || source.buffer.length > MAX_STICKER_BYTES) throw new Error('The processed sticker exceeds Discord’s 512 KB limit.');
            const created = await message.guild.stickers.create({
                file: { attachment: source.buffer, name: source.filename },
                name,
                description: `Added by ${message.author.username}`.slice(0, 100),
                tags: '✨'
            }, `Added by ${message.author.tag}`);
            return message.reply(card('Sticker Added', '> ' + (message.t?.('stickerAdded', { name: created.name }) || `Successfully added **${created.name}** to this server.`) + `\n> ID: \`${created.id}\`` + (source.convertedFromGif ? '\n> ' + (message.t?.('stickerGifNote') || 'GIF converted to a static sticker using its first frame.') : '')));
        } catch (error) {
            const reason = error.code === 30039 ? 'This server has reached its sticker limit.'
                : error.code === 50013 ? 'I am missing permission to manage stickers.'
                : error.code === 50035 ? 'Discord rejected the image format or sticker metadata.'
                : error.message || 'Unknown error.';
            return message.reply(card('Sticker Add Failed', `> ${reason}`));
        }
    }
};

module.exports._internals = { safeName, detectImageType, isPrivateAddress, resolvePublicUrl, normalizeImage };
