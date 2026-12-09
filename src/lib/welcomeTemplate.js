const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { replaceMessageVariables } = require('./messageVariables');
function expand(value, context) {
    let text = String(value || '').trim();
    text = text.replace(/\{(user|server)\.(mention|avatar|icon)\}?/gi, (m, subject, property) => {
        if (subject.toLowerCase() === 'user') return property.toLowerCase() === 'mention' ? '{userMention}' : '{userAvatar}';
        return property.toLowerCase() === 'mention' ? '{server}' : '{serverIcon}';
    });
    return replaceMessageVariables(text, context);
}
function getValue(segment, name) {
    const match = segment.match(new RegExp('^\\s*\\{?' + name + '\\s*:\\s*([\\s\\S]*)$', 'i'));
    if (!match) return null;
    let value = match[1].trim();
    if (value.endsWith('}')) value = value.slice(0, -1).trim();
    return value;
}
function makeButton(segment, context) {
    const body = getValue(segment, 'button');
    if (body == null) return null;
    const values = {};
    for (const part of body.split(/\s*&&\s*/)) {
        const index = part.indexOf(':');
        if (index >= 0) values[part.slice(0, index).trim().toLowerCase()] = part.slice(index + 1).trim();
    }
    const url = expand(values.url || '', context);
    if (!/^https?:\/\//i.test(url)) return null;
    return new ButtonBuilder().setLabel(expand(values.label || 'Open', context).slice(0, 80)).setStyle(ButtonStyle.Link).setURL(url);
}
function renderWelcomeTemplate(template, context = {}) {
    const segments = String(template || '').split(/\s*\$v\s*/);
    let content = '';
    let started = false;
    const embed = new EmbedBuilder();
    const buttons = [];
    let hasEmbed = false;
    for (const raw of segments) {
        const segment = raw.trim();
        if (!segment) continue;
        if (!started) {
            const marker = segment.indexOf('{embed}');
            if (marker < 0) { content += (content ? '\n' : '') + segment; continue; }
            content += (content ? '\n' : '') + segment.slice(0, marker).trim();
            started = true; hasEmbed = true;
            const rest = segment.slice(marker + 6).trim();
            if (rest) segments.push(rest);
            continue;
        }
        if (/^\{?timestamp\}?$/i.test(segment)) { embed.setTimestamp(); continue; }
        const button = makeButton(segment, context);
        if (button) { if (buttons.length < 5) buttons.push(button); continue; }
        const color = getValue(segment, 'color');
        if (color != null) { const hex = color.match(/^#?([0-9a-f]{6})$/i); if (hex) embed.setColor(parseInt(hex[1], 16)); continue; }
        for (const field of ['title', 'description', 'thumbnail', 'image', 'footer', 'author']) {
            const value = getValue(segment, field);
            if (value == null) continue;
            const resolved = expand(value, context);
            if (field === 'title') embed.setTitle(resolved.slice(0, 256));
            else if (field === 'description') embed.setDescription(resolved.slice(0, 4096));
            else if (field === 'thumbnail' && /^https?:\/\//i.test(resolved)) embed.setThumbnail(resolved);
            else if (field === 'image' && /^https?:\/\//i.test(resolved)) embed.setImage(resolved);
            else if (field === 'footer') embed.setFooter({ text: resolved.slice(0, 2048) });
            else if (field === 'author') embed.setAuthor({ name: resolved.slice(0, 256) });
            break;
        }
    }
    const payload = {};
    const resolvedContent = expand(content, context);
    if (resolvedContent) payload.content = resolvedContent;
    if (hasEmbed && Object.keys(embed.toJSON()).length) payload.embeds = [embed];
    if (buttons.length) payload.components = [new ActionRowBuilder().addComponents(buttons)];
    if (!payload.content && !payload.embeds?.length) payload.content = ' ';
    return payload;
}
module.exports = { renderWelcomeTemplate };
