const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    StringSelectMenuOptionBuilder,
    MessageFlags,
    SeparatorSpacingSize,
    PermissionFlagsBits,
} = require('discord.js');
const { insertOrUpdateConfig, getConfig, deleteGuildData } = require('../../../data/vanityRoles');
const { getAll } = require('../../../data/pg');

module.exports = {
    async execute(interactionOrMessage) {
        try {
            const isSlashCommand = Boolean(interactionOrMessage.isChatInputCommand?.() || interactionOrMessage.isCommand?.());
            const guild = interactionOrMessage.guild;
            if (!guild) {
                const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent('### Server Only\nThis command can only be used in a server.'));
                return interactionOrMessage.reply({ components: [container], flags: MessageFlags.IsComponentsV2, ephemeral: true });
            }

            const userId = isSlashCommand ? interactionOrMessage.user.id : interactionOrMessage.author.id;
            const botMember = guild.members.me || await guild.members.fetchMe();
            if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
                const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Permission Denied\nI need the Manage Roles permission to configure Guild Tag roles.'));
                return interactionOrMessage.reply({ components: [container], flags: MessageFlags.IsComponentsV2, ephemeral: true });
            }

            const roles = guild.roles.cache
                .filter(role => role.id !== guild.id && !role.managed && role.position < botMember.roles.highest.position)
                .sort((a, b) => b.position - a.position)
                .first(25);

            if (!roles.length) {
                const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent('### No Available Roles'))
                    .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
                    .addTextDisplayComponents(new TextDisplayBuilder().setContent('> Create a role below the bot\'s highest role.\n> The role must not be managed by an app.'));
                return interactionOrMessage.reply({ components: [container], flags: MessageFlags.IsComponentsV2, ephemeral: true });
            }

            const roleSelect = new StringSelectMenuBuilder()
                .setCustomId('vr_role_select')
                .setPlaceholder('Select the reward role')
                .addOptions(roles.map(role => new StringSelectMenuOptionBuilder()
                    .setLabel(role.name)
                    .setDescription('Grants the selected role when a member enables this server as their Guild Tag.')
                    .setValue(role.id)));

            const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Guild Tag Role Setup\nChoose the role Kona should grant to members using this server as their Discord Guild Tag. Running setup again replaces the current reward role.'))
                .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
                .addTextDisplayComponents(new TextDisplayBuilder().setContent('**Select the reward role**'))
                .addActionRowComponents(new ActionRowBuilder().addComponents(roleSelect))
                .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
                .addTextDisplayComponents(new TextDisplayBuilder().setContent('**How it works**\n- Grants the selected role when a member enables this server as their Guild Tag.\n- Removes the role when they disable or switch away from this server.\n- Roles assigned manually are not removed by this system.'));

            const replyResult = await interactionOrMessage.reply({
                components: [container],
                flags: MessageFlags.IsComponentsV2,
                fetchReply: true,
            });
            // Prefix replies return a Message; slash replies may return an interaction response.
            const msg = isSlashCommand
                ? await interactionOrMessage.fetchReply()
                : replyResult;

            const collector = msg.createMessageComponentCollector({
                filter: interaction => interaction.user.id === userId,
                time: 300000,
                max: 1,
            });

            collector.on('collect', async interaction => {
                if (interaction.customId !== 'vr_role_select') return;
                try {
                    const roleId = interaction.values[0];
                    const previousConfig = await getConfig(guild.id);
                    if (previousConfig && previousConfig.roleId !== roleId) {
                        const trackedRows = await getAll(
                            'SELECT "userId" FROM vanity_role_users WHERE "guildId" = $1',
                            [guild.id]
                        );
                        const previousRole = guild.roles.cache.get(previousConfig.roleId);
                        let failedRemovals = 0;

                        if (previousRole) {
                            for (const row of trackedRows || []) {
                                const member = guild.members.cache.get(row.userId) ||
                                    await guild.members.fetch(row.userId).catch(() => null);
                                if (!member || !member.roles.cache.has(previousRole.id)) continue;
                                try {
                                    await member.roles.remove(previousRole, 'Guild Tag reward role was changed');
                                } catch (error) {
                                    failedRemovals++;
                                    console.error('[VANITY_ROLES] Could not replace previous reward role:', error.message);
                                }
                            }
                        }

                        if (failedRemovals > 0) {
                            throw new Error(`Could not remove the previous reward role from ${failedRemovals} member(s). Check the bot's role permissions and hierarchy.`);
                        }
                        await deleteGuildData(guild.id);
                    }
                    await insertOrUpdateConfig(guild.id, roleId, guild.id);

                    const success = new ContainerBuilder().setAccentColor(0x2B2D31)
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent('### Guild Tag Role Configured'))
                        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                            `**Reward Role:** <@&${roleId}>\n\nKona will grant this role when a member enables **${guild.name}** as their Discord Guild Tag, and remove it when they switch away or disable it.\n\nExisting members may need to toggle their Guild Tag or rejoin for Discord to send the member update.`
                        ));
                    await interaction.update({ components: [success], flags: MessageFlags.IsComponentsV2 });
                    collector.stop('configured');
                } catch (error) {
                    console.error('[VANITY_ROLES] Setup selection failed:', error);
                    const failed = new ContainerBuilder().setAccentColor(0x2B2D31)
                        .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Setup Failed\nKona could not save the Guild Tag role configuration. Please try again.'));
                    if (interaction.deferred || interaction.replied) {
                        await interaction.followUp({ components: [failed], flags: MessageFlags.IsComponentsV2, ephemeral: true }).catch(() => {});
                    } else {
                        await interaction.update({ components: [failed], flags: MessageFlags.IsComponentsV2 }).catch(() => {});
                    }
                }
            });
        } catch (error) {
            console.error('[VANITY_ROLES] Setup command error:', error);
            const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent('# Error\nFailed to set up Guild Tag roles.'));
            return interactionOrMessage.reply({ components: [container], flags: MessageFlags.IsComponentsV2, ephemeral: true }).catch(() => {});
        }
    },
};
