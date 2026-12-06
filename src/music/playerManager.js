const { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder } = require('discord.js');

function button(action, label, style, guildId, disabled = false) {
    return new ButtonBuilder()
        .setCustomId('kona_music:' + action + ':' + guildId)
        .setLabel(label)
        .setStyle(style)
        .setDisabled(disabled);
}

function buildPlayerPayload(queue, song) {
    const repeatNames = ['Off', 'Song', 'Queue'];
    const embed = new EmbedBuilder()
        .setColor(0x5B92D3)
        .setAuthor({ name: 'Kona Music Player' })
        .setTitle(song.name || 'Unknown track')
        .setURL(song.url || 'https://www.youtube.com')
        .addFields(
            { name: 'Duration', value: song.formattedDuration || 'Live', inline: true },
            { name: 'Volume', value: String(queue.volume) + '%', inline: true },
            { name: 'Repeat', value: repeatNames[queue.repeatMode] || 'Off', inline: true },
            { name: 'Status', value: queue.paused ? 'Paused' : 'Playing', inline: true },
            { name: 'Up next', value: String(Math.max(0, queue.songs.length - 1)) + ' track(s)', inline: true }
        )
        .setFooter({ text: 'Kona Music • Use the controls below' });

    if (song.thumbnail && /^https?:\/\//i.test(song.thumbnail)) embed.setThumbnail(song.thumbnail);
    if (song.uploader?.name) embed.setDescription('Requested from YouTube • ' + song.uploader.name);

    const rowOne = new ActionRowBuilder().addComponents(
        button('previous', 'Previous', ButtonStyle.Secondary, queue.id, !queue.previousSongs?.length),
        button('pause', queue.paused ? 'Resume' : 'Pause', ButtonStyle.Primary, queue.id),
        button('skip', 'Skip', ButtonStyle.Secondary, queue.id, queue.songs.length < 2),
        button('stop', 'Stop', ButtonStyle.Danger, queue.id),
        button('loop', 'Loop', ButtonStyle.Secondary, queue.id)
    );
    const rowTwo = new ActionRowBuilder().addComponents(
        button('shuffle', 'Shuffle', ButtonStyle.Secondary, queue.id, queue.songs.length < 3),
        button('queue', 'Queue', ButtonStyle.Secondary, queue.id),
        button('volume_down', 'Vol -', ButtonStyle.Secondary, queue.id),
        button('volume_up', 'Vol +', ButtonStyle.Secondary, queue.id),
        button('lyrics', 'Lyrics', ButtonStyle.Success, queue.id)
    );
    return { embeds: [embed], components: [rowOne, rowTwo] };
}

async function updatePlayerMessage(client, queue, song) {
    if (!queue.textChannel) return null;
    client.musicPlayers ||= new Map();
    const payload = buildPlayerPayload(queue, song);
    const existing = client.musicPlayers.get(queue.id);
    if (existing && existing.channelId === queue.textChannel.id) {
        try {
            await existing.edit(payload);
            return existing;
        } catch (_) { client.musicPlayers.delete(queue.id); }
    }
    const message = await queue.textChannel.send(payload);
    client.musicPlayers.set(queue.id, message);
    return message;
}

async function markPlayerFinished(client, queue) {
    client.musicPlayers ||= new Map();
    const message = client.musicPlayers.get(queue.id);
    if (!message) return;
    try {
        await message.edit({
            embeds: [new EmbedBuilder().setColor(0x2B2D31).setTitle('Playback finished').setDescription('The music queue has ended.')],
            components: []
        });
    } catch (_) {}
    client.musicPlayers.delete(queue.id);
}

module.exports = { buildPlayerPayload, updatePlayerMessage, markPlayerFinished };
