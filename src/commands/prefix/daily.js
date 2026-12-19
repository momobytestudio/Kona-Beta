const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const { EconomyAccount } = require('../../data/models');
const { claimReward, formatKredits } = require('../../lib/economy');
const { safeSyncAchievements: syncAchievements } = require('../../lib/economyExtras');
const { translateCommand: t } = require('../../lib/economyLocalization');

function panel(title, body) {
    const box = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Daily Rewards\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    return { components: [box], flags: MessageFlags.IsComponentsV2 };
}

module.exports = {
    name: 'daily',
    aliases: ['dailies'],
    description: 'Claim your global daily Kredits reward.',
    async execute(message, args = []) {
        const action = String(args[0] || '').toLowerCase();
        if (action === 'claim') {
            let result;
            try { result = await claimReward({ userId: message.author.id, action: 'daily' }); }
            catch (error) { return message.reply(panel(t(message, 'dailyUnavailable'), error.message)); }
            await syncAchievements(message.author.id);
            return message.reply(panel(t(message, 'dailyClaimed'), t(message, 'dailyClaimBody', {
                amount: formatKredits(result.amount),
                streak: result.streak,
                wallet: formatKredits(result.walletAfter)
            })));
        }
        if (action === 'streak') {
            const account = await EconomyAccount.findByPk(message.author.id);
            return message.reply(panel(t(message, 'dailyStreak'), t(message, 'dailyStreakBody', {
                streak: account?.dailyStreak || 0
            })));
        }
        return message.reply(panel('Usage', t(message, 'dailyUsage')));
    }
};