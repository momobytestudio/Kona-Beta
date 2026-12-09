const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { replaceMessageVariables } = require('./messageVariables');

function expand(value, context) {
    const normalized = String(value ?? '').trim().replace(
        /\{(user|server)\.(mention|avatar|icon)\}?/gi,
        (_match, subject, property) => {
            const owner = subject.toLowerCase();
            const key = property.toLowerCase();
            if (owner === 'user') return key === 'mention' ? '{userMention}' : '{userAvatar}';
            return key === 'icon' ? '{serverIcon}' : '{server}';
        }
    );
    return replaceMessageVariables(normalized, context);
}

function directiveValue(segment, name) {
    const match = String(segment).match(new RegExp('^\\s*\\{?' + name + '\\s*:\\s*([\\s\\S]*?)\\s*\\}?\\s*$', 'i'));
    return match ? match[1].trim() : null;
}

function parseButton(segment, context) {
    const body = directiveValue(segment, 'button');
    if (body === null) return null;

    const options = {};
    for (const part of body.split(/\s*&&\s*/)) {
        const separator = part.indexOf(':');
        if (separator === -1) continue;
        options[part.slice(0, separator).trim().toLowerCase()] = part.slice(separator + 1).trim();
    }

    const label = expand(options.label || 'Open', context);
    const url = expand(options.url || '', context);
    if (!/^https?:\/\//i.test(url)) return null;

    return new ButtonBuilder()
        .setLabel(label.slice(0, 80) || 'Open')
        .setStyle(ButtonStyle.Link)
        .setURL(url);
}

function renderWelcomeTemplate(template, context = {}) {
    const segments = String(template || '').split(/\s*\$v\s*/);
    const embed = new EmbedBuilder();
    const buttons = [];
    let content = '';
    let embedStarted = false;
    let embedConfigured = false;

    for (const rawSegment of segments) {
        let segment = rawSegment.trim();
        if (!segment) continue;

        if (!embedStarted) {
            const marker = segment.indexOf('{embed}');
            if (marker === -1) {
                content += (content ? '\n' : '') + segment;
                continue;
            }
            // Content before {embed} is intentionally omitted for embed-style welcome layouts.
            // This keeps the rendered message aligned with a single-embed design.
            segment = segment.slice(marker + '{embed}'.length).trim();
            embedStarted = true;
            if (!segment) continue;
        }

        if (/^\{?timestamp\}?$/i.test(segment)) {
            embed.setTimestamp();
            embedConfigured = true;
            continue;
        }

        const button = parseButton(segment, context);
        if (button) {
            if (buttons.length < 5) buttons.push(button);
            continue;
        }

        const color = directiveValue(segment, 'color');
        if (color !== null) {
            const match = color.match(/^#?([0-9a-f]{6})$/i);
            if (match) {
                embed.setColor(parseInt(match[1], 16));
                embedConfigured = true;
            }
            continue;
        }

        for (const field of ['title', 'description', 'thumbnail', 'image', 'footer', 'author']) {
            const value = directiveValue(segment, field);
            if (value === null) continue;

            const resolved = expand(value, context);
            if (field === 'title' && resolved) embed.setTitle(resolved.slice(0, 256));
            else if (field === 'description' && resolved) embed.setDescription(resolved.slice(0, 4096));
            else if (field === 'thumbnail' && /^https?:\/\//i.test(resolved)) embed.setThumbnail(resolved);
            else if (field === 'image' && /^https?:\/\//i.test(resolved)) embed.setImage(resolved);
            else if (field === 'footer' && resolved) embed.setFooter({ text: resolved.slice(0, 2048) });
            else if (field === 'author' && resolved) embed.setAuthor({ name: resolved.slice(0, 256) });
            embedConfigured = true;
            break;
        }
    }

    const payload = {};
    const resolvedContent = expand(content, context);
    if (resolvedContent) payload.content = resolvedContent;
    if (embedStarted && embedConfigured) payload.embeds = [embed];
    if (buttons.length) payload.components = [new ActionRowBuilder().addComponents(buttons)];
    if (!payload.content && !payload.embeds?.length) payload.content = ' ';
    return payload;
}

module.exports = { renderWelcomeTemplate };
