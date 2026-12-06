const { EmbedBuilder } = require('discord.js');
const { startLiveLyrics } = require('./liveLyrics');

function getQueue(message) {
    const queue = message.client.distube?.getQueue(message.guildId);
    if (!queue) {
        message.reply('There is no music playing in this server.').catch(() => {});
        return null;
    }
    return queue;
}

function sameVoiceChannel(message, queue) {
    const memberChannel = message.member?.voice?.channel;
    const botChannel = queue.voiceChannel;
    if (!memberChannel || !botChannel || memberChannel.id !== botChannel.id) {
        message.reply('You need to be in the same voice channel as Kona to use these controls.').catch(() => {});
        return false;
    }
    return true;
}

async function play(message, args) {
    if (!message.guild) return message.reply('Music commands can only be used in a server.');
    const voiceChannel = message.member?.voice?.channel;
    if (!voiceChannel) return message.reply('Join a voice channel first.');
    const query = args.join(' ').trim();
    if (!query) return require('../lib/helpMenu').sendHelp('music', message);
    try {
        await message.client.distube.play(voiceChannel, query, {
            textChannel: message.channel,
            member: message.member,
            message
        });
    } catch (error) {
        console.error('[Music] Play request failed:', error);
        return message.reply('I could not find or play that track. Check the link or try another search.');
    }
}

async function pause(message) {
    const queue = getQueue(message);
    if (!queue || !sameVoiceChannel(message, queue)) return;
    if (queue.paused) return message.reply('The music is already paused. Use .resume to continue.');
    try { await queue.pause(); } catch (_) { return message.reply('Could not pause the current track.'); }
    return message.reply('Playback paused.');
}

async function resume(message) {
    const queue = getQueue(message);
    if (!queue || !sameVoiceChannel(message, queue)) return;
    if (!queue.paused) return message.reply('The music is already playing.');
    try { await queue.resume(); } catch (_) { return message.reply('Could not resume the current track.'); }
    return message.reply('Playback resumed.');
}

async function skip(message) {
    const queue = getQueue(message);
    if (!queue || !sameVoiceChannel(message, queue)) return;
    try { await queue.skip(); } catch (_) { return message.reply('There is no next track in the queue.'); }
    return message.reply('Skipped the current track.');
}

async function previous(message) {
    const queue = getQueue(message);
    if (!queue || !sameVoiceChannel(message, queue)) return;
    try { await queue.previous(); } catch (_) { return message.reply('There is no previous track available.'); }
    return message.reply('Playing the previous track.');
}

async function stop(message) {
    const queue = getQueue(message);
    if (!queue || !sameVoiceChannel(message, queue)) return;
    try { await queue.stop(); } catch (_) { return message.reply('Could not stop playback.'); }
    return message.reply('Playback stopped and the queue was cleared.');
}

async function shuffle(message) {
    const queue = getQueue(message);
    if (!queue || !sameVoiceChannel(message, queue)) return;
    if (queue.songs.length < 3) return message.reply('Add at least two upcoming tracks before shuffling.');
    await queue.shuffle();
    return message.reply('The upcoming queue has been shuffled.');
}

async function loop(message, args) {
    const queue = getQueue(message);
    if (!queue || !sameVoiceChannel(message, queue)) return;
    const modes = { off: 0, song: 1, queue: 2 };
    const requested = (args[0] || '').toLowerCase();
    let mode;
    if (!requested) mode = queue.setRepeatMode();
    else if (Object.prototype.hasOwnProperty.call(modes, requested)) mode = queue.setRepeatMode(modes[requested]);
    else return message.reply('Usage: .loop [off|song|queue]');
    return message.reply('Repeat mode: **' + ['Off', 'Song', 'Queue'][mode] + '**.');
}

async function volume(message, args) {
    const queue = getQueue(message);
    if (!queue || !sameVoiceChannel(message, queue)) return;
    if (!args.length) return message.reply('Current volume: **' + queue.volume + '%**. Use .volume 1-100 to change it.');
    const value = Number(args[0]);
    if (!Number.isInteger(value) || value < 1 || value > 100) return message.reply('Volume must be a whole number between 1 and 100.');
    queue.setVolume(value);
    return message.reply('Volume set to **' + value + '%**.');
}

async function showQueue(message) {
    const queue = getQueue(message);
    if (!queue) return;
    const lines = queue.songs.slice(0, 10).map((song, index) =>
        (index === 0 ? '**Now playing:** ' : '**' + index + '.** ') +
        '[' + String(song.name || 'Unknown track').slice(0, 90) + '](' + (song.url || 'https://www.youtube.com') + ') · ' +
        (song.formattedDuration || 'Live')
    );
    const embed = new EmbedBuilder().setColor(0x5B92D3).setTitle('Music Queue')
        .setDescription(lines.join('\n') || 'The queue is empty.')
        .setFooter({ text: queue.songs.length + ' track(s) in queue' });
    return message.reply({ embeds: [embed] });
}

async function lyrics(message) {
    const queue = getQueue(message);
    if (!queue || !sameVoiceChannel(message, queue)) return;
    const song = queue.songs[0];
    if (!song) return message.reply('There is no current track.');
    try { await startLiveLyrics(message.channel, queue, song); }
    catch (error) {
        console.error('[Music] Lyrics request failed:', error);
        return message.reply('I could not retrieve lyrics right now. Please try again later.');
    }
}

module.exports = {
    play: { name: 'play', aliases: ['p'], description: 'Play a song or add it to the queue', category: 'music', execute: play },
    pause: { name: 'pause', description: 'Pause the current track', category: 'music', execute: pause },
    resume: { name: 'resume', description: 'Resume playback', category: 'music', execute: resume },
    skip: { name: 'skip', description: 'Skip the current track', category: 'music', execute: skip },
    previous: { name: 'previous', aliases: ['prev'], description: 'Play the previous track', category: 'music', execute: previous },
    stop: { name: 'stop', description: 'Stop playback and clear the queue', category: 'music', execute: stop },
    queue: { name: 'queue', aliases: ['q'], description: 'Show the music queue', category: 'music', execute: showQueue },
    volume: { name: 'volume', description: 'View or change music volume', category: 'music', execute: volume },
    shuffle: { name: 'shuffle', description: 'Shuffle upcoming tracks', category: 'music', execute: shuffle },
    loop: { name: 'loop', description: 'Cycle repeat mode or choose off, song, or queue', category: 'music', execute: loop },
    lyrics: { name: 'lyrics', aliases: ['ly'], description: 'Show live synchronized lyrics', category: 'music', execute: lyrics }
};
