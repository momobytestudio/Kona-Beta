const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    MessageFlags,
    SeparatorSpacingSize
} = require('discord.js');
const { getConfig, getVanityUsers } = require('../../../data/vanityRoles');

module.exports = {
    async execute(interactionOrMessage) {
        try {
            const guild = interactionOrMessage.guild;
            const config = await getConfig(guild.id);

            if (!config) {
                const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent('# No Configuration\nVanity roles are not set up for this server.'))
                    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent('Run `vanity setup` to get started.'));
                return interactionOrMessage.reply({ components: [container], flags: MessageFlags.IsComponentsV2, ephemeral: true });
            }

            const role = guild.roles.cache.get(config.roleId);
            const roleName = role ? `<@&${config.roleId}>` : '(Deleted Role)';
            const users = await getVanityUsers(guild.id);
            const count = users?.total || 0;
            const timestamp = Math.floor(Number(config.createdAt) || Math.floor(Date.now() / 1000));

            const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Vanity Roles Configuration'))
                .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                    `**Reward Role:** ${roleName}\n**Vanity Code:** ${config.vanityCode}\n**Vanity Code:** ${config.vanityCode}\n**Members tracked:** ${count}\n**Configured:** <t:${timestamp}:d>`
                ))
                .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(false))
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                    '**How it works**\n- Grants the role when the configured invite code appears in a member's custom profile status.\n- Removes the role when the code is removed from their status.\n- Roles assigned manually are not removed by this system.'
                ));

            return interactionOrMessage.reply({ components: [container], flags: MessageFlags.IsComponentsV2, ephemeral: true });
        } catch (error) {
            console.error('[VANITY_ROLES] Config command error:', error);
            const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Error\nFailed to retrieve the vanity code role configuration.'));
            return interactionOrMessage.reply({ components: [container], flags: MessageFlags.IsComponentsV2, ephemeral: true }).catch(() => {});
        }
    }
};
