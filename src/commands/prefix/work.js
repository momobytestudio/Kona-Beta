const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const { claimReward, formatKredits } = require('../../lib/economy');
const { safeSyncAchievements: syncAchievements } = require('../../lib/economyExtras');
const { translateCommand: t } = require('../../lib/economyLocalization');

function panel(title, body) {
    const box = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Work\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    return { components: [box], flags: MessageFlags.IsComponentsV2 };
}

module.exports = {
    name: 'work',
    aliases: ['job'],
    description: 'Earn Kredits through work.',
    async execute(message, args = []) {
        const action = String(args[0] || '').toLowerCase();
        if (action === 'jobs') {
            return message.reply(panel(t(message, 'workJobs'), t(message, 'workJobsBody')));
        }
        if (action === 'start') {
            let result;
            try { result = await claimReward({ userId: message.author.id, action: 'work' }); }
            catch (error) { return message.reply(panel(t(message, 'workUnavailable'), error.message)); }
            await syncAchievements(message.author.id);
            return message.reply(panel(t(message, 'workComplete'), t(message, 'workCompleteBody', {
                amount: formatKredits(result.amount),
                wallet: formatKredits(result.walletAfter)
            })));
        }
        return message.reply(panel('Usage', t(message, 'workUsage')));
    }
};