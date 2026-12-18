const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const rpg = require('../../lib/rpg');

function panel(title, body) {
    const box = new ContainerBuilder()
        .setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona RPG\\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));

    return {
        components: [box],
        flags: MessageFlags.IsComponentsV2,
        allowedMentions: { parse: [] }
    };
}

module.exports = {
    name: 'battle',
    aliases: ['fight'],
    description: 'Fight enemies and manage your character health.',
    async execute(message, args = []) {
        const sub = String(args[0] || '').toLowerCase();

        if (sub === 'fight') {
            try {
                const x = await rpg.adventure(message.author.id);
                const details =
                    '**Enemy:** ' + x.enemy.name + '\\n' +
                    '**Reward:** K' + x.reward + ' · ' + x.xp + ' XP\\n' +
                    '**HP:** ' + x.hp + '/' + x.maxHp +
                    (x.drop ? '\\n**Drop:** ' + x.drop.name : '');
                return message.reply(panel(x.won ? 'Battle won' : 'Battle lost', details));
            } catch (e) {
                return message.reply(panel('Battle unavailable', e.message));
            }
        }

        if (sub === 'rest') {
            const c = await rpg.rest(message.author.id);
            return message.reply(panel('Rested', 'Your HP is restored to **' + c.hp + '/' + c.maxHp + '**.'));
        }

        if (sub === 'status' && String(args[1] || '').toLowerCase() === 'view') {
            const c = await rpg.status(message.author.id);
            return message.reply(panel(
                'Character status',
                '**Level:** ' + c.level + '\\n' +
                '**XP:** ' + c.xp + ' / ' + (100 + (c.level - 1) * 75) + '\\n' +
                '**HP:** ' + c.hp + '/' + c.maxHp + '\\n' +
                '**Attack:** ' + c.attack + '\\n' +
                '**Defense:** ' + c.defense
            ));
        }

        return message.reply(panel('Usage', 'Use .battle fight, .battle rest, or .battle status view.'));
    }
};
