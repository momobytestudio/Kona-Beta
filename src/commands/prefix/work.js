const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const { claimReward, formatKredits } = require('../../lib/economy');
const { safeSyncAchievements: safeSyncAchievements: syncAchievements } = require('../../lib/economyExtras');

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
            return message.reply(panel('Available Jobs', 'Kona has a rotating work system planned. For now, `.work start` assigns a random task and pays K100–K300.\n**Cooldown:** 30 minutes.'));
        }
        if (action === 'start') {
            let result;
            try { result = await claimReward({ userId: message.author.id, action: 'work' }); }
            catch (error) { return message.reply(panel('Shift Unavailable', error.message)); }
            await syncAchievements(message.author.id);
            return message.reply(panel('Shift Complete', 'You finished your shift and earned **' + formatKredits(result.amount) + '**.\n**Wallet:** ' + formatKredits(result.walletAfter) + '\n**Next shift:** in 30 minutes.'));
        }
        return message.reply(panel('Usage', 'Use `.work jobs` or `.work start`.'));
    }
};
