const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const { listShop, buyItem } = require('../../lib/economyExtras');
const { formatKredits } = require('../../lib/economy');
const { safeSyncAchievements: safeSyncAchievements: syncAchievements } = require('../../lib/economyExtras');

function panel(title, body) {
    const box = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Kredits Shop\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    return { components: [box], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

module.exports = {
    name: 'shop',
    aliases: ['store'],
    description: 'Browse and purchase global economy items.',
    async execute(message, args = []) {
        const action = String(args[0] || '').toLowerCase();
        if (action === 'browse') {
            const items = await listShop();
            const lines = items.map(item =>
                '**' + item.name + '** · `' + item.itemId + '`\n' + item.description +
                '\nPrice: **' + formatKredits(item.price) + '** · Resale: ' + formatKredits(item.sellPrice)
            );
            return message.reply(panel('Available Items', lines.join('\n\n') || 'The shop is empty.'));
        }
        if (action === 'buy') {
            const itemId = String(args[1] || '').toLowerCase();
            const quantity = args[2] || 1;
            if (!itemId) return message.reply(panel('Usage', 'Use `.shop buy <item-id> [quantity]`.'));
            try {
                const result = await buyItem({ userId: message.author.id, itemId, quantity });
                await syncAchievements(message.author.id);
                return message.reply(panel('Purchase Complete',
                    'Bought **' + result.quantity + 'x ' + result.item.name + '** for **' + formatKredits(result.total) +
                    '**.\n**Wallet:** ' + formatKredits(result.walletAfter)
                ));
            } catch (error) {
                return message.reply(panel('Purchase Rejected', error.message));
            }
        }
        return message.reply(panel('Usage', 'Use `.shop browse` or `.shop buy <item-id> [quantity]`.'));
    }
};
