const { EmbedBuilder } = require('discord.js');
const { getLyrics } = require('./lyricsManager');
const sessions = new Map();

function safeText(value) {
    return String(value || '').replace(/[\\*_~|]/g, '\\$&').slice(0, 900);
}

function getFrame(lyrics, currentMs) {
    const lines = lyrics.lines || [];
    if (!lines.length) return null;
    let index = lines.findIndex((line, i) => {
        const next = lines[i + 1];
        return currentMs >= line.start && (!next || currentMs < next.start);
    });
    if (index < 0) index = currentMs < lines[0].start ? 0 : lines.length - 1;
    const current = lines[index];
    const previous = lines[index - 1];
    const next = lines[index + 1];
    const words = current.words || [];
    const activeWord = words.findIndex(word => currentMs >= word.start && currentMs <= word.end);
    let currentText = safeText(current.text);
    if (words.length) {
        const rendered = words.map((word, wordIndex) => {
            const text = safeText(word.text);
            return wordIndex === activeWord ? '**' + text + '**' : text;
        }).join('');
        if (rendered.trim()) currentText = rendered;
    }
    return {
        key: index + ':' + activeWord,
        description: [previous ? ' ' + safeText(previous.text) : null, '> ' + (currentText || safeText(current.text)), next ? ' ' + safeText(next.text) : null]
            .filter(Boolean).join('\n\n')
    };
}

function buildEmbed(song, lyrics, currentMs) {
    const frame = getFrame(lyrics, currentMs);
    const embed = new EmbedBuilder()
        .setColor(0x5B92D3)
        .setTitle('Live Lyrics')
        .setDescription(frame?.description || safeText(lyrics.plain).slice(0, 4000) || 'Lyrics are unavailable.')
        .addFields(
            { name: 'Track', value: safeText(song.name || 'Unknown track'), inline: true },
            { name: 'Provider', value: lyrics.provider + ' · ' + lyrics.syncLevel, inline: true }
        )
        .setFooter({ text: 'Kona Music • Lyrics timing depends on source availability' });
    return { embed, key: frame?.key || 'plain' };
}

async function startLiveLyrics(channel, queue, song) {
    stopLiveLyrics(queue.id);
    const lyrics = await getLyrics(song);
    if (!lyrics) {
        return channel.send({
            embeds: [new EmbedBuilder().setColor(0x2B2D31).setTitle('Lyrics unavailable')
                .setDescription('No lyrics were found for this track from LiriQo or LRCLIB.')]
        });
    }
    const initial = buildEmbed(song, lyrics, Math.max(0, queue.currentTime || 0) * 1000);
    const message = await channel.send({ embeds: [initial.embed] });
    if (!lyrics.lines.length) return message;

    const session = { message, queue, song, lyrics, lastKey: initial.key, timer: null };
    session.timer = setInterval(async () => {
        if (!sessions.has(queue.id)) return;
        const frame = buildEmbed(song, lyrics, Math.max(0, queue.currentTime || 0) * 1000);
        if (frame.key === session.lastKey) return;
        session.lastKey = frame.key;
        try { await message.edit({ embeds: [frame.embed] }); }
        catch (error) { stopLiveLyrics(queue.id); }
    }, 1000);
    sessions.set(queue.id, session);
    return message;
}

function isLiveLyricsActive(guildId) {
    return sessions.has(guildId);
}

function stopLiveLyrics(guildId) {
    const session = sessions.get(guildId);
    if (!session) return;
    clearInterval(session.timer);
    sessions.delete(guildId);
}

module.exports = { startLiveLyrics, stopLiveLyrics, isLiveLyricsActive };
