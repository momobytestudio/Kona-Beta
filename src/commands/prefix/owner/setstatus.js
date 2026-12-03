const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags, ActivityType } = require('discord.js');
const config = require('../../../config');

const statuses = ['online', 'idle', 'dnd', 'invisible'];
const activityTypes = {
    playing: ActivityType.Playing,
    watching: ActivityType.Watching,
    listening: ActivityType.Listening,
    competing: ActivityType.Competing
};

module.exports = {
    name: 'setstatus',
    description: 'Change Kona presence and activity',
    aliases: ['statusset'],
    ownerOnly: true,

    async execute(message, args) {
        if (message.author.id !== config.OWNER_ID) return;

        const status = (args[0] || '').toLowerCase();
        const activity = (args[1] || '').toLowerCase();
        const activityText = args.slice(2).join(' ').trim();

        if (!statuses.includes(status) || !activityTypes[activity] || !activityText) {
            return message.reply({
                content: [
                    '**Usage:** `.setstatus <online|idle|dnd|invisible> <playing|watching|listening|competing> <text>`',
                    '**Example:** `.setstatus online playing Kona | .help`'
                ].join('\n')
            });
        }

        try {
            message.client.user.setPresence({
                status,
                activities: [{ name: activityText, type: activityTypes[activity] }]
            });

            config.STATUS.status = status;
            config.STATUS.activity = activityText;
            config.STATUS.activityType = activity;

            const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent('**Kona Status Updated**')
                )
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`> **Status:** ${status}\n> **Activity:** ${activity} ${activityText}`)
                )
                .addSeparatorComponents(
                    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
                )
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`-# Admin restricted access | ${config.BOT_NAME}`)
                );

            return message.reply({
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });
        } catch (error) {
            return message.reply(`Failed to update status: ${error.message}`);
        }
    }
};
