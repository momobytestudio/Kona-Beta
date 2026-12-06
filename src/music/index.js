const { DisTube } = require('distube');
const { YouTubePlugin } = require('@distube/youtube');
const { updatePlayerMessage, markPlayerFinished } = require('./playerManager');
const { startLiveLyrics, stopLiveLyrics, isLiveLyricsActive } = require('./liveLyrics');

function initializeMusic(client) {
    const distube = new DisTube(client, {
        plugins: [new YouTubePlugin()],
        emitNewSongOnly: true,
        savePreviousSongs: true
    });

    distube.on('playSong', async (queue, song) => {
        const shouldRefreshLyrics = isLiveLyricsActive(queue.id);
        if (shouldRefreshLyrics) stopLiveLyrics(queue.id);
        try { await updatePlayerMessage(client, queue, song); }
        catch (error) { console.error('[Music] Could not update player:', error); }
        if (shouldRefreshLyrics && queue.textChannel) {
            startLiveLyrics(queue.textChannel, queue, song).catch(error => console.error('[Music] Could not refresh lyrics:', error));
        }
    });

    distube.on('addSong', (queue, song) => {
        if (queue.textChannel) {
            queue.textChannel.send('Added to queue: **' + (song.name || 'Unknown track') + '** · ' + (song.formattedDuration || 'Live'))
                .catch(error => console.error('[Music] Queue notice failed:', error));
        }
    });

    distube.on('finish', queue => {
        stopLiveLyrics(queue.id);
        markPlayerFinished(client, queue).catch(() => {});
    });

    distube.on('deleteQueue', queue => {
        stopLiveLyrics(queue.id);
        markPlayerFinished(client, queue).catch(() => {});
    });

    distube.on('empty', queue => {
        if (queue.textChannel) queue.textChannel.send('Everyone left the voice channel, so I disconnected.').catch(() => {});
    });

    distube.on('error', (error, queue) => {
        console.error('[Music] DisTube error:', error);
        if (queue?.textChannel) {
            queue.textChannel.send('I could not play that track. Try another search or link.').catch(() => {});
        }
    });

    return distube;
}

module.exports = { initializeMusic };
