const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const config = require('../../../config');
const { PremiumHistory } = require('../../../data/models');
const { getAccount, selectServer, recordSourceChange, setSourceStatus } = require('../../../lib/premium/entitlements');

const SOURCE_PREFIX = 'kona-christmas-beta:';
const MAX_WINNERS = 3;

function response(title, body) {
    const container = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Premium Beta\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    return { components: [container], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

module.exports = {
    name: 'premiumgrant',
    aliases: ['premgrant'],
    description: 'Grant or revoke a Christmas Premium Beta server entitlement',
    ownerOnly: true,

    async execute(message, args) {
        if (message.author.id !== config.OWNER_ID) {
            return message.reply(response('Owner Only', 'Only the bot owner can manage Christmas Premium Beta grants.'));
        }

        const action = String(args[0] || '').toLowerCase();
        if (action === 'revoke') {
            const guildId = String(args[1] || '').trim();
            if (!/^\d{17,20}$/.test(guildId)) {
                return message.reply(response('Usage', 'Use `.premiumgrant revoke <serverID>`.'));
            }
            const source = await setSourceStatus(SOURCE_PREFIX + guildId, 'revoked', {
                action: 'christmas_beta_revoked'
            });
            if (!source) return message.reply(response('Not Found', 'No Christmas Premium Beta grant exists for that server.'));
            return message.reply(response('Access Revoked', 'Christmas Premium Beta access has been revoked for **' + guildId + '**.'));
        }

        const guildId = String(args[0] || '').trim();
        const days = Number(args[1]);
        if (!/^\d{17,20}$/.test(guildId) || !Number.isInteger(days) || days < 1 || days > 365) {
            return message.reply(response('Usage', 'Use `.premiumgrant <serverID> <days>` to grant access, or `.premiumgrant revoke <serverID>` to revoke it. Duration must be 1–365 days.'));
        }

        const guild = message.client.guilds.cache.get(guildId);
        if (!guild) {
            return message.reply(response('Server Not Found', 'Kona is not currently in that server. Invite Kona first, then try again.'));
        }

        const sourceId = SOURCE_PREFIX + guildId;
        const history = await PremiumHistory.findAll({
            where: { action: 'christmas_beta_granted' },
            attributes: ['details']
        });
        const grantedGuildIds = new Set(history.map(entry => entry.details && entry.details.guildId).filter(Boolean));
        if (!grantedGuildIds.has(guildId) && grantedGuildIds.size >= MAX_WINNERS) {
            return message.reply(response('Beta Full', 'All 3 Christmas Premium Beta server slots have already been assigned.'));
        }

        const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
        const ownerId = guild.ownerId;
        const account = await getAccount(ownerId);
        if (account && account.selectedGuildId && account.selectedGuildId !== guildId) {
            return message.reply(response('Server Slot Already Used',
                'The owner of **' + guild.name + '** already has a Premium server assignment. The beta grant was not applied because each supporter account can assign benefits to only one server. Review that existing assignment before transferring it.'
            ));
        }
        await selectServer(ownerId, guildId);
        await recordSourceChange({
            sourceId,
            userId: ownerId,
            sourceType: 'manual',
            tier: 'premium',
            status: 'active',
            startsAt: new Date(),
            expiresAt,
            metadata: { campaign: 'christmas-2026-beta', guildId, grantedBy: message.author.id },
            action: 'christmas_beta_granted'
        });

        return message.reply(response('Premium Granted',
            '**Server:** ' + guild.name + '\n' +
            '**Server ID:** `' + guildId + '`\n' +
            '**Server owner:** <@' + ownerId + '>\n' +
            '**Duration:** ' + days + ' days\n' +
            '**Expires:** <t:' + Math.floor(expiresAt.getTime() / 1000) + ':F>\n\n' +
            'The server now has the Christmas Beta Premium entitlement and a saved-embed-template limit of 50.'
        ));
    }
};
