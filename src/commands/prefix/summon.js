const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    MessageFlags,
    EmbedBuilder
} = require('discord.js');
const rpg = require('../../lib/rpg');
const {
    SUMMON_ANIMATIONS,
    SUMMON_ANIMATION_EXPIRES_AT,
    SUMMON_ANIMATION_DURATION_MS,
    SUMMON_ANIMATION_BUFFER_MS
} = require('../../assets/summonAnimations');

const RARITY_ORDER = Object.freeze({ Common: 1, Uncommon: 2, Rare: 3, Epic: 4, Legendary: 5 });
const RARITY_ANIMATION = Object.freeze({ Common: 'blue', Uncommon: 'blue', Rare: 'blue', Epic: 'purple', Legendary: 'gold' });
const RARITY_COLORS = Object.freeze({ Common: 0xA8A8A8, Uncommon: 0x55B96B, Rare: 0x4B8FE8, Epic: 0xA56BDB, Legendary: 0xE7B84B });

function panel(title, body, color = 0x2B2D31) {
    const box = new ContainerBuilder()
        .setAccentColor(color)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona RPG\\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    return { components: [box], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

function getPullCount(message, args) {
    const invokedAlias = message.content.match(/\bsummon(10|[1-9])\b/i);
    if (invokedAlias) return Number(invokedAlias[1]);
    const first = String(args[0] || '').toLowerCase();
    if (/^(?:[1-9]|10)$/.test(first)) return Number(first);
    if (first === 'roll' && /^(?:[1-9]|10)$/.test(String(args[1] || ''))) return Number(args[1]);
    if (first === 'roll') return 1;
    if (!first && /\\broll\\b/i.test(message.content)) return 1;
    return 0;
}

function getAnimationKey(results) {
    return results.reduce((best, result) =>
        (RARITY_ORDER[result.item.rarity] || 0) > (RARITY_ORDER[best] || 0)
            ? result.item.rarity : best, 'Common');
}

function formatResults(results) {
    const lines = results.map((result, index) => {
        const notes = [];
        if (result.hardPity) notes.push('Hard pity');
        if (result.wonFeatured) notes.push('Featured Starbreaker');
        else if (result.lostFiftyFifty) notes.push('50/50 lost');
        return '**' + (index + 1) + '. ' + result.item.name + '** · ' + result.item.rarity +
            (notes.length ? ' — ' + notes.join(' · ') : '') + '\\n' + result.item.description;
    });
    const highest = getAnimationKey(results);
    return {
        color: RARITY_COLORS[highest] || 0x2B2D31,
        body: lines.join('\\n\\n') +
            '\\n\\n**Total cost:** K' + (results.length * 250) +
            '\\n**Pity:** ' + results[results.length - 1].pity + '/50' +
            (results[results.length - 1].guaranteedFeatured ? '\\n**Featured guarantee:** Active' : '')
    };
}

async function playAnimation(message, rarity) {
    const key = RARITY_ANIMATION[rarity] || 'blue';
    const url = SUMMON_ANIMATIONS[key];
    if (!url || Date.now() >= (SUMMON_ANIMATION_EXPIRES_AT[key] || 0)) return false;
    try {
        const animation = new EmbedBuilder()
            .setColor(RARITY_COLORS[rarity] || 0x2B2D31)
            .setImage(url);
        await message.channel.send({ embeds: [animation], allowedMentions: { parse: [] } });
        await new Promise(resolve => setTimeout(resolve, SUMMON_ANIMATION_DURATION_MS + SUMMON_ANIMATION_BUFFER_MS));
        return true;
    } catch (error) {
        console.warn('[SUMMON] Animation could not be displayed:', error.message);
        return false;
    }
}

module.exports = {
    name: 'summon',
    aliases: ['roll', ...Array.from({ length: 10 }, (_, index) => 'summon' + (index + 1))],
    description: 'Perform 1–10 RPG equipment summons.',
    async execute(message, args = []) {
        const sub = String(args[0] || '').toLowerCase();
        if (sub === 'pity' && String(args[1] || '').toLowerCase() === 'view') {
            try {
                const character = await rpg.status(message.author.id);
                return message.reply(panel(
                    'Summon pity',
                    'The Starfall banner features **Starbreaker**. Legendary pulls have a **50/50** chance between featured and standard items. Lose the 50/50 and your next Legendary is guaranteed featured.\\n' +
                    '**Hard pity:** 50 summons guarantees Starbreaker.\\n' +
                    '**Current pity:** ' + character.pity + '/50.\\n' +
                    '**Featured guarantee:** ' + (character.guaranteedFeatured ? 'Active' : 'Not active') + '.'
                ));
            } catch (error) {
                return message.reply(panel('Summon status unavailable', error.message));
            }
        }

        const count = getPullCount(message, args);
        if (!count) {
            return message.reply(panel(
                'Usage',
                'Use \`.summon1\` through \`.summon10\`, \`.summon roll\`, or \`.summon pity view\`.\\n' +
                'Each pull costs **K250**. A multi-pull is charged atomically.'
            ));
        }

        let pull;
        try {
            pull = await rpg.summonMany(message.author.id, count);
        } catch (error) {
            return message.reply(panel('Summon failed', error.message));
        }

        const highestRarity = getAnimationKey(pull.items);
        await playAnimation(message, highestRarity);
        const result = formatResults(pull.items);
        return message.channel.send(panel(
            pull.items.length === 1 ? 'Summon result' : 'Summon results · ' + pull.items.length + ' pulls',
            result.body,
            result.color
        ));
    }
};
