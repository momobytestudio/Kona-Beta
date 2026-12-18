const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const { EconomyAccount } = require('../../data/models');
const { claimReward, formatKredits } = require('../../lib/economy');
const { safeSyncAchievements: safeSyncAchievements: syncAchievements } = require('../../lib/economyExtras');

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
            catch (error) { return message.reply(panel('Daily Not Available', error.message)); }
            await syncAchievements(message.author.id);
            return message.reply(panel('Daily Claimed', 'You received **' + formatKredits(result.amount) + '**.\n**Daily streak:** ' + result.streak + ' day(s).\n**Wallet:** ' + formatKredits(result.walletAfter)));
        }
        if (action === 'streak') {
            const account = await EconomyAccount.findByPk(message.author.id);
            return message.reply(panel('Daily Streak', '**Current streak:** ' + (account?.dailyStreak || 0) + ' day(s).\nClaim once every 24 hours to keep it going.'));
        }
        return message.reply(panel('Usage', 'Use `.daily claim` or `.daily streak`.'));
    }
};
