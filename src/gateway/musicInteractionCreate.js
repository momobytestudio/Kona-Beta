const { Events, EmbedBuilder, MessageFlags } = require('discord.js');
const { startLiveLyrics } = require('../music/liveLyrics');

function getQueue(interaction, guildId) {
    return interaction.client.distube?.getQueue(guildId);
}

function inSameVoiceChannel(interaction, queue) {
    const memberChannelId = interaction.member?.voice?.channelId;
    const botChannelId = queue?.voiceChannel?.id;
    return Boolean(memberChannelId && botChannelId && memberChannelId === botChannelId);
}

module.exports = {
    name: Events.InteractionCreate,
    async execute(interaction) {
        if (!interaction.isButton() || !interaction.customId.startsWith('kona_music:')) return;
        const parts = interaction.customId.split(':');
        const action = parts[1];
        const guildId = parts[2];

        if (!interaction.guild || interaction.guildId !== guildId) {
            return interaction.reply({ content: 'This music player belongs to another server.', flags: MessageFlags.Ephemeral });
        }
        const queue = getQueue(interaction, guildId);
        if (!queue) return interaction.reply({ content: 'There is no active music queue.', flags: MessageFlags.Ephemeral });
        if (!inSameVoiceChannel(interaction, queue)) {
            return interaction.reply({ content: 'Join Kona in the same voice channel to use these controls.', flags: MessageFlags.Ephemeral });
        }

        try {
            if (action === 'lyrics') {
                await interaction.deferReply({ flags: MessageFlags.Ephemeral });
                await startLiveLyrics(interaction.channel, queue, queue.songs[0]);
                return interaction.editReply('Live lyrics panel sent to this channel.');
            }
            if (action === 'queue') {
                const lines = queue.songs.slice(0, 10).map((song, index) =>
                    (index === 0 ? '**Now playing:** ' : '**' + index + '.** ') +
                    String(song.name || 'Unknown track').slice(0, 90) + ' · ' + (song.formattedDuration || 'Live')
                );
                const embed = new EmbedBuilder().setColor(0x5B92D3).setTitle('Music Queue')
                    .setDescription(lines.join('\n') || 'The queue is empty.');
                return interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
            }

            if (action === 'pause') {
                if (queue.paused) await queue.resume();
                else await queue.pause();
            } else if (action === 'skip') {
                await queue.skip();
            } else if (action === 'previous') {
                await queue.previous();
            } else if (action === 'stop') {
                await queue.stop();
            } else if (action === 'shuffle') {
                await queue.shuffle();
            } else if (action === 'loop') {
                queue.setRepeatMode();
            } else if (action === 'volume_down') {
                queue.setVolume(Math.max(1, queue.volume - 10));
            } else if (action === 'volume_up') {
                queue.setVolume(Math.min(100, queue.volume + 10));
            }

            const currentSong = queue.songs[0];
            if (currentSong) {
                const { updatePlayerMessage } = require('../music/playerManager');
                await updatePlayerMessage(interaction.client, queue, currentSong);
            }
            return interaction.deferUpdate();
        } catch (error) {
            console.error('[Music] Player control failed:', error);
            if (interaction.deferred || interaction.replied) {
                return interaction.followUp({ content: 'That player action could not be completed.', flags: MessageFlags.Ephemeral }).catch(() => {});
            }
            return interaction.reply({ content: 'That player action could not be completed.', flags: MessageFlags.Ephemeral });
        }
    }
};
