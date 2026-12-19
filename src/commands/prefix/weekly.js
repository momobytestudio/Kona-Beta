const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const { claimReward, formatKredits } = require('../../lib/economy');
const { safeSyncAchievements: syncAchievements } = require('../../lib/economyExtras');
const { translateCommand: t } = require('../../lib/economyLocalization');

function panel(title, body) {
    const box = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Weekly Rewards\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    return { components: [box], flags: MessageFlags.IsComponentsV2 };
}

module.exports = {
    name: 'weekly',
    aliases: ['week'],
    description: 'Claim your global weekly Kredits reward.',
    async execute(message, args = []) {
        if (String(args[0] || '').toLowerCase() !== 'claim') {
            return message.reply(panel('Usage', t(message, 'weeklyUsage')));
        }
        let result;
        try { result = await claimReward({ userId: message.author.id, action: 'weekly' }); }
        catch (error) { return message.reply(panel(t(message, 'weeklyUnavailable'), error.message)); }
        await syncAchievements(message.author.id);
        return message.reply(panel(t(message, 'weeklyClaimed'), t(message, 'weeklyClaimBody', {
            amount: formatKredits(result.amount),
            wallet: formatKredits(result.walletAfter)
        })));
    }
};