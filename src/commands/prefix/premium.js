const {
    ActionRowBuilder, ButtonBuilder, ButtonStyle,
    StringSelectMenuBuilder, StringSelectMenuOptionBuilder,
    ContainerBuilder, TextDisplayBuilder, SeparatorBuilder,
    SeparatorSpacingSize, MessageFlags, PermissionFlagsBits
} = require('discord.js');
const { TIER_LABELS, getAccount, getUserSources, selectServer } = require('../../lib/premium/entitlements');

const THEME = 0x2B2D31;
const BOOST_TIERS = [
    { label: 'Supporter', requirement: '1 verified boost', perks: 'Supporter profile decoration, welcome/goodbye templates, custom embed colors and extra configuration capacity.' },
    { label: 'Super Supporter', requirement: '2 verified boosts', perks: 'Everything in Supporter, advanced message customization, higher limits and basic server activity insights.' },
    { label: 'Elite Supporter', requirement: '3 verified boosts', perks: 'Everything in Super Supporter, expanded embed customization, highest supporter limits, detailed activity reports and priority support.' }
];
const PAID_TIERS = [
    { label: 'Premium', requirement: 'Paid subscription', perks: 'Elite-level customization plus exclusive themes, extra saved presets and extended analytics history.' },
    { label: 'Premium Plus', requirement: 'Higher paid subscription', perks: 'Everything in Premium, maximum configuration limits, advanced reports, more presets and early access to selected features.' }
];

function panel(title, body) {
    return new ContainerBuilder().setAccentColor(THEME)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Premium\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
}

function dashboardButtons(id) {
    return [
        new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('premium_overview_' + id).setLabel('Overview').setStyle(ButtonStyle.Primary),
            new ButtonBuilder().setCustomId('premium_boost_' + id).setLabel('Boost Rewards').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('premium_paid_' + id).setLabel('Paid Premium').setStyle(ButtonStyle.Secondary)
        ),
        new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('premium_preview_' + id).setLabel('Preview Features').setStyle(ButtonStyle.Secondary),
            new ButtonBuilder().setCustomId('premium_select_' + id).setLabel('Select Server').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId('premium_mine_' + id).setLabel('My Premium').setStyle(ButtonStyle.Secondary)
        )
    ];
}

function tierText(items) {
    return items.map(item => '**' + item.label + '** — ' + item.requirement + '\n' + item.perks).join('\n\n');
}

async function getManageableGuilds(client, userId) {
    const available = [];
    for (const guild of client.guilds.cache.values()) {
        try {
            const member = await guild.members.fetch(userId);
            if (guild.ownerId === userId || member.permissions.has(PermissionFlagsBits.ManageGuild)) available.push(guild);
        } catch (_) {}
    }
    return available.slice(0, 25);
}

function isValidSource(source, now = new Date()) {
    return (source.status === 'active' && (!source.expiresAt || new Date(source.expiresAt) > now)) ||
        (source.status === 'grace' && source.graceUntil && new Date(source.graceUntil) > now);
}

module.exports = {
    name: 'premium',
    aliases: ['prem', 'supporter'],
    description: 'View Kona Premium tiers, previews and server assignment.',
    async execute(message) {
        if (!message.guild) return message.reply('Use this command in a server.');
        const userId = message.author.id;
        const account = await getAccount(userId);
        const sources = await getUserSources(userId);
        const activeSources = sources.filter(source => isValidSource(source));
        const selectedGuild = account && account.selectedGuildId ? message.client.guilds.cache.get(account.selectedGuildId) : null;
        const id = message.id;

        const reply = await message.reply({
            components: [panel('Premium Overview',
                '**Your supporter account**\n' +
                '**Selected server:** ' + (selectedGuild ? selectedGuild.name : 'Not selected') + '\n' +
                '**Active entitlements:** ' + (activeSources.length ? activeSources.map(source => TIER_LABELS[source.tier] || source.tier).join(', ') : 'None yet') + '\n\n' +
                'Kona Premium has two independent unlock paths: boost rewards in the official support server, or a paid subscription. Benefits apply to **one selected server per supporter account**.\n\n' +
                'Explore the tiers, preview planned features or select the server that should receive your benefits. Previewing never activates or consumes Premium.'
            ), ...dashboardButtons(id)],
            flags: MessageFlags.IsComponentsV2,
            allowedMentions: { parse: [] }
        });

        let pendingGuildId = null;
        const collector = reply.createMessageComponentCollector({
            filter: interaction => interaction.user.id === userId && interaction.customId.endsWith('_' + id),
            time: 10 * 60 * 1000
        });

        const updatePanel = (interaction, component, extraRows = []) => interaction.update({
            components: [component, ...extraRows, ...dashboardButtons(id)],
            flags: MessageFlags.IsComponentsV2,
            allowedMentions: { parse: [] }
        });

        collector.on('collect', async interaction => {
            try {
                if (interaction.isStringSelectMenu() && interaction.customId === 'premium_guild_' + id) {
                    const selectedId = interaction.values[0];
                    const guild = message.client.guilds.cache.get(selectedId);
                    if (!guild) return interaction.reply({ content: 'That server is unavailable. Please choose another.', ephemeral: true });
                    const member = await guild.members.fetch(userId).catch(() => null);
                    if (!member || (guild.ownerId !== userId && !member.permissions.has(PermissionFlagsBits.ManageGuild))) {
                        return interaction.reply({ content: 'You need Manage Server permission in that server to select it.', ephemeral: true });
                    }
                    pendingGuildId = selectedId;
                    const confirm = new ActionRowBuilder().addComponents(
                        new ButtonBuilder().setCustomId('premium_confirm_' + id).setLabel('Confirm Server').setStyle(ButtonStyle.Success),
                        new ButtonBuilder().setCustomId('premium_cancel_' + id).setLabel('Cancel').setStyle(ButtonStyle.Secondary)
                    );
                    return interaction.update({
                        components: [
                            panel('Confirm Server Transfer',
                                'You selected **' + guild.name + '**.\n\nConfirming assigns your one Premium server slot here. If another server is selected, it will lose access to your Premium benefits.'
                            ),
                            confirm,
                            ...dashboardButtons(id)
                        ],
                        flags: MessageFlags.IsComponentsV2
                    });
                }

                const action = interaction.customId.slice(0, -('_' + id).length);
                if (action === 'premium_overview') {
                    const latest = await getAccount(userId);
                    const guild = latest && latest.selectedGuildId ? message.client.guilds.cache.get(latest.selectedGuildId) : null;
                    const currentSources = (await getUserSources(userId)).filter(source => isValidSource(source));
                    return updatePanel(interaction, panel('Premium Overview',
                        '**Selected server:** ' + (guild ? guild.name : 'Not selected') + '\n' +
                        '**Active entitlements:** ' + (currentSources.length ? currentSources.map(source => TIER_LABELS[source.tier] || source.tier).join(', ') : 'None yet') + '\n\n' +
                        'Boost rewards and paid subscriptions are tracked separately. One supporter account can assign its benefits to one server at a time.'
                    ));
                }
                if (action === 'premium_boost') {
                    return updatePanel(interaction, panel('Boost Rewards', tierText(BOOST_TIERS) +
                        '\n\n-# Boost rewards will only activate after Kona can reliably verify each member’s contribution. The server’s total boost level alone does not prove an individual’s boost count.'
                    ));
                }
                if (action === 'premium_paid') {
                    return updatePanel(interaction, panel('Paid Premium', tierText(PAID_TIERS) +
                        '\n\n-# Subscription checkout is not open yet. No payment will be taken from this dashboard.'
                    ));
                }
                if (action === 'premium_preview') {
                    return updatePanel(interaction, panel('Feature Previews',
                        '**Embed themes**\nPreview exclusive colors and layouts without applying them.\n\n' +
                        '**Welcome and goodbye designs**\nExplore additional message templates.\n\n' +
                        '**Saved configuration presets**\nSee how multiple server setups can be stored and switched.\n\n' +
                        '**Server analytics**\nPreview activity summaries and longer reporting history.\n\n' +
                        '-# These are previews of planned Premium benefits. Opening this page does not activate Premium or change server settings.'
                    ));
                }
                if (action === 'premium_mine') {
                    const latest = await getAccount(userId);
                    const allSources = await getUserSources(userId);
                    const guild = latest && latest.selectedGuildId ? message.client.guilds.cache.get(latest.selectedGuildId) : null;
                    const lines = allSources.length
                        ? allSources.map(source => '- **' + (TIER_LABELS[source.tier] || source.tier) + '** · ' + source.sourceType + ' · ' + source.status).join('\n')
                        : 'No Premium entitlements are registered to your account yet.';
                    return updatePanel(interaction, panel('My Premium',
                        '**Selected server:** ' + (guild ? guild.name : 'None') + '\n\n' + lines +
                        '\n\nYour boost and subscription records remain separate, even if both are active.'
                    ));
                }
                if (action === 'premium_select') {
                    const guilds = await getManageableGuilds(message.client, userId);
                    if (!guilds.length) return interaction.reply({ content: 'I could not find a mutual server where you have Manage Server permission.', ephemeral: true });
                    const menu = new StringSelectMenuBuilder()
                        .setCustomId('premium_guild_' + id)
                        .setPlaceholder('Choose the one server for your Premium benefits')
                        .addOptions(guilds.map(guild => new StringSelectMenuOptionBuilder()
                            .setLabel(guild.name.slice(0, 100))
                            .setDescription('Use Premium benefits in this server')
                            .setValue(guild.id)));
                    const current = await getAccount(userId);
                    pendingGuildId = null;
                    return updatePanel(interaction, panel('Select Your Server',
                        'Choose one server where your Premium benefits should apply. You must own the server or have **Manage Server** permission.\n\n' +
                        '**Current selection:** ' + (current && current.selectedGuildId ? '<#' + current.selectedGuildId + '>' : 'None') +
                        '\n\nChanging servers transfers the assignment. The previous server will lose supporter benefits.'
                    ), [new ActionRowBuilder().addComponents(menu)]);
                }
                if (action === 'premium_confirm') {
                    if (!pendingGuildId) return interaction.reply({ content: 'Choose a server first.', ephemeral: true });
                    const guild = message.client.guilds.cache.get(pendingGuildId);
                    if (!guild) return interaction.reply({ content: 'Kona is no longer in that server. Please choose another.', ephemeral: true });
                    const member = await guild.members.fetch(userId).catch(() => null);
                    if (!member || (guild.ownerId !== userId && !member.permissions.has(PermissionFlagsBits.ManageGuild))) {
                        pendingGuildId = null;
                        return interaction.reply({ content: 'You no longer have permission to manage that server. Choose another server.', ephemeral: true });
                    }
                    const result = await selectServer(userId, guild.id);
                    pendingGuildId = null;
                    const previous = result.previousGuildId && result.previousGuildId !== guild.id ? '\nThe previous server has been unassigned.' : '';
                    return updatePanel(interaction, panel('Server Selected',
                        'Your Premium account is now assigned to **' + guild.name + '**.' + previous +
                        '\n\nThis assignment does not activate an entitlement by itself; it determines where verified Premium benefits will apply.'
                    ));
                }
                if (action === 'premium_cancel') {
                    pendingGuildId = null;
                    return updatePanel(interaction, panel('Server Selection Cancelled', 'Your existing server assignment has not been changed.'));
                }
            } catch (error) {
                console.error('[PREMIUM] Dashboard interaction failed:', error);
                if (!interaction.replied && !interaction.deferred) {
                    await interaction.reply({ content: 'Something went wrong while updating the Premium dashboard. Please try again.', ephemeral: true }).catch(() => {});
                }
            }
        });

        collector.on('end', async () => {
            try {
                await reply.edit({ components: [panel('Dashboard Closed', 'Run .premium again whenever you want to review your Premium account.')] });
            } catch (_) {}
        });
    }
};
