const emojis = require('../../../emojis.json');
const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    MessageFlags,
    SeparatorSpacingSize
} = require('discord.js');
const { deleteConfig, deleteGuildData, getConfig } = require('../../../data/vanityRoles');
const { getAll } = require('../../../data/pg');

module.exports = {
    async execute(interactionOrMessage) {
        try {
            const isSlashCommand = Boolean(interactionOrMessage.isChatInputCommand?.() || interactionOrMessage.isCommand?.());
            const guild = interactionOrMessage.guild;
            if (!guild) {
                const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Server Only\nThis command can only be used in a server.'));
                return interactionOrMessage.reply({ components: [container], flags: MessageFlags.IsComponentsV2, ephemeral: true });
            }

            const userId = isSlashCommand ? interactionOrMessage.user.id : interactionOrMessage.author.id;
            const config = await getConfig(guild.id);
            if (!config) {
                const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Nothing to Reset\nvanity roles are not set up for this server.'));
                return interactionOrMessage.reply({ components: [container], flags: MessageFlags.IsComponentsV2, ephemeral: true });
            }

            const confirmButtons = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('reset_cancel').setLabel('Cancel').setStyle(ButtonStyle.Secondary),
                new ButtonBuilder().setCustomId('reset_confirm').setLabel('Remove vanity Setup').setStyle(ButtonStyle.Danger)
            );

            const confirmContainer = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Confirm Reset'))
                .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                    'This will remove:\n' +
                    '- The vanity reward role configuration\n' +
                    '- Kona\'s vanity tracking data\n' +
                    '- Reward roles previously granted by Kona\n\n' +
                    'This action cannot be undone.'
                ))
                .addActionRowComponents(confirmButtons);

            const replyResult = await interactionOrMessage.reply({
                components: [confirmContainer],
                flags: MessageFlags.IsComponentsV2,
                fetchReply: true
            });
            const msg = isSlashCommand
                ? await interactionOrMessage.fetchReply()
                : replyResult;

            const collector = msg.createMessageComponentCollector({
                filter: interaction => interaction.user.id === userId,
                time: 30000,
                max: 1
            });

            collector.on('collect', async interaction => {
                if (interaction.customId === 'reset_cancel') {
                    const cancel = new ContainerBuilder().setAccentColor(0x2B2D31)
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent('vanity reset cancelled.'));
                    return interaction.update({ components: [cancel], flags: MessageFlags.IsComponentsV2 });
                }

                if (interaction.customId !== 'reset_confirm') return;

                try {
                    const trackedRows = await getAll(
                        'SELECT "userId" FROM vanity_role_users WHERE "guildId" = $1',
                        [guild.id]
                    );
                    const rewardRole = guild.roles.cache.get(config.roleId);
                    let failedRemovals = 0;

                    if (rewardRole) {
                        for (const row of trackedRows || []) {
                            const member = guild.members.cache.get(row.userId) ||
                                await guild.members.fetch(row.userId).catch(() => null);
                            if (!member || !member.roles.cache.has(rewardRole.id)) continue;
                            try {
                                await member.roles.remove(rewardRole, 'vanity reward role configuration reset');
                            } catch (error) {
                                failedRemovals++;
                                console.error('[VANITY_ROLES] Could not remove tracked role during reset:', error.message);
                            }
                        }
                    }

                    if (failedRemovals > 0) {
                        const failed = new ContainerBuilder().setAccentColor(0x2B2D31)
                            .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                                `# Reset Incomplete\nKona could not remove the reward role from ${failedRemovals} member(s). The configuration and tracking data were kept so you can fix the bot's role permissions and retry.`
                            ));
                        return interaction.update({ components: [failed], flags: MessageFlags.IsComponentsV2 });
                    }

                    await deleteConfig(guild.id);
                    require('../../../gateway/trackVanityRoles').clearConfigCache(guild.id);
                    await deleteGuildData(guild.id);

                    const success = new ContainerBuilder().setAccentColor(0x2B2D31)
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                            `# Reset Complete ${emojis.success}\nvanity role settings and tracked reward roles have been removed.`
                        ));
                    await interaction.update({ components: [success], flags: MessageFlags.IsComponentsV2 });
                } catch (error) {
                    console.error('[VANITY_ROLES] Reset confirmation failed:', error);
                    const failed = new ContainerBuilder().setAccentColor(0x2B2D31)
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Reset Failed\nKona could not complete the vanity reset. Your configuration was kept.'));
                    await interaction.update({ components: [failed], flags: MessageFlags.IsComponentsV2 }).catch(() => {});
                }
            });
        } catch (error) {
            console.error('[VANITY_ROLES] Reset command error:', error);
            const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Error\nFailed to reset vanity roles.'));
            return interactionOrMessage.reply({ components: [container], flags: MessageFlags.IsComponentsV2, ephemeral: true }).catch(() => {});
        }
    }
};
