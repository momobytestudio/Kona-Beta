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
    name: 'summon',
    aliases: ['roll'],
    description: 'Summon random RPG equipment.',
    async execute(message, args = []) {
        const sub = String(args[0] || '').toLowerCase();

        if (sub === 'roll') {
            try {
                const x = await rpg.summon(message.author.id);
                return message.reply(panel(
                    'Summon result',
                    '**' + x.item.name + '**\\n' +
                    '**Rarity:** ' + x.item.rarity + '\\n' +
                    x.item.description + '\\n' +
                    '**Cost:** K250\\n' +
                    '**Pity:** ' + x.pity + '/50' +
                    (x.hardPity ? '\\n**Hard pity activated.**' : '') +
                    (x.wonFeatured ? '\\n**Featured 5★ obtained!**' :
                        x.lostFiftyFifty ? '\\n50/50 lost. Your next Legendary is guaranteed featured.' :
                            x.guaranteedFeatured ? '\\n**Featured guarantee is active.**' : '')
                ));
            } catch (e) {
                return message.reply(panel('Summon failed', e.message));
            }
        }

        if (sub === 'pity' && String(args[1] || '').toLowerCase() === 'view') {
            const c = await rpg.status(message.author.id);
            return message.reply(panel(
                'Summon pity',
                'The Starfall banner features **Starbreaker**. Legendary pulls have a **50/50** chance between featured and standard items. Lose the 50/50 and your next Legendary is guaranteed featured.\\n' +
                '**Hard pity:** 50 summons guarantees Starbreaker.\\n' +
                '**Current pity:** ' + c.pity + '/50.\\n' +
                '**Featured guarantee:** ' + (c.guaranteedFeatured ? 'Active' : 'Not active') + '.'
            ));
        }

        return message.reply(panel('Usage', 'Use .summon roll or .summon pity view.'));
    }
};
