const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const config = require('../../../config');

module.exports = {
    name: 'maintenance',
    description: 'Toggle bot maintenance mode',
    aliases: ['maint'],
    ownerOnly: true,

    async execute(message, args) {
        if (message.author.id !== config.OWNER_ID) return;

        const enabled = !message.client.maintenanceMode;
        message.client.maintenanceMode = enabled;

        const container = new ContainerBuilder().setAccentColor(0x2B2D31)
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`**Maintenance Mode — ${enabled ? 'Enabled' : 'Disabled'}**`)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    enabled
                        ? '> Kona is now in maintenance mode. Commands are temporarily unavailable to everyone except the owner.'
                        : '> Maintenance mode has been disabled. Commands are available again.'
                )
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
    }
};
