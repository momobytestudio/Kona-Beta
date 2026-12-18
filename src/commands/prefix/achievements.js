const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const { ACHIEVEMENTS, safeSyncAchievements: syncAchievements } = require('../../lib/economyExtras');

function panel(title, body) {
    const box = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Achievements\\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    return { components: [box], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

module.exports = {
    name: 'achievements',
    aliases: ['achieve'],
    description: 'View your global economy achievements.',
    async execute(message, args = []) {
        if (String(args[0] || '').toLowerCase() !== 'view') {
            return message.reply(panel('Usage', 'Use `.achievements view`.'));
        }
        const owned = await syncAchievements(message.author.id);
        const unlocked = new Set(owned.map(item => item.id));
        const lines = ACHIEVEMENTS.map(item =>
            (unlocked.has(item.id) ? '🏆' : '🔒') + ' **' + item.name + '** — ' + item.description
        );
        return message.reply(panel('Your Achievements · ' + owned.length + '/' + ACHIEVEMENTS.length, lines.join('\\n')));
    }
};
