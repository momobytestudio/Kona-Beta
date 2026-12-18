const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const { getInventory, sellItem, useItem, safeSyncAchievements: syncAchievements } = require('../../lib/economyExtras');
const { formatKredits } = require('../../lib/economy');

function panel(title, body) {
    const box = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Inventory\\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    return { components: [box], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

module.exports = {
    name: 'inventory',
    aliases: ['inv'],
    description: 'View, use and sell your global inventory items.',
    async execute(message, args = []) {
        const action = String(args[0] || '').toLowerCase();
        if (action === 'view') {
            const items = await getInventory(message.author.id);
            if (!items.length) return message.reply(panel('Your Inventory', 'Your inventory is empty. Visit `.shop browse` to see what is available.'));
            const lines = items.map(({ item, quantity }) =>
                '**' + item.name + '** · `' + item.itemId + '` · x' + quantity +
                '\\nResale value: ' + formatKredits(item.sellPrice) + ' each'
            );
            return message.reply(panel('Your Inventory', lines.join('\\n\\n')));
        }
        if (action === 'sell') {
            const itemId = String(args[1] || '').toLowerCase();
            const quantity = args[2] || 1;
            if (!itemId) return message.reply(panel('Usage', 'Use `.inventory sell <item-id> [quantity]`.'));
            try {
                const result = await sellItem({ userId: message.author.id, itemId, quantity });
                await syncAchievements(message.author.id);
                return message.reply(panel('Items Sold',
                    'Sold **' + result.quantity + 'x ' + result.item.name + '** for **' + formatKredits(result.total) +
                    '**.\\n**Wallet:** ' + formatKredits(result.walletAfter)
                ));
            } catch (error) {
                return message.reply(panel('Sale Rejected', error.message));
            }
        }
        if (action === 'use') {
            const itemId = String(args[1] || '').toLowerCase();
            if (!itemId) return message.reply(panel('Usage', 'Use `.inventory use <item-id>`.'));
            try {
                const result = await useItem({ userId: message.author.id, itemId });
                return message.reply(panel('Item Used', '**Energy Drink** consumed. Your work cooldown now ends <t:' +
                    Math.floor(new Date(result.nextAvailableAt).getTime() / 1000) + ':R>.'));
            } catch (error) {
                return message.reply(panel('Cannot Use Item', error.message));
            }
        }
        return message.reply(panel('Usage', 'Use `.inventory view`, `.inventory use <item-id>`, or `.inventory sell <item-id> [quantity]`.'));
    }
};
