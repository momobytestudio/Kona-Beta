const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const { getAccount, formatKredits } = require('../../lib/economy');
const { getInventory, safeSyncAchievements: syncAchievements } = require('../../lib/economyExtras');
const { StockHolding, StockCompany } = require('../../data/models');

function panel(title, body) {
    const box = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Economy Profile\\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    return { components: [box], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

module.exports = {
    name: 'profile',
    aliases: ['econprofile'],
    description: 'View a global economy profile.',
    async execute(message, args = []) {
        const action = String(args[0] || '').toLowerCase();
        const target = message.mentions.users.first() || message.author;
        if (target.id !== message.author.id && action !== 'view' && action !== 'achievements') {
            return message.reply(panel('Usage', 'Use `.profile view [@user]` or `.profile achievements [@user]`.'));
        }
        if (action === 'view') {
            const account = await getAccount(target.id);
            const [inventory, holdings, companies, achievements] = await Promise.all([
                getInventory(target.id),
                StockHolding.findAll({ where: { userId: target.id } }),
                StockCompany.findAll(),
                syncAchievements(target.id)
            ]);
            const prices = new Map(companies.map(company => [company.symbol, BigInt(company.currentPrice)]));
            const stockValue = holdings.reduce((sum, item) => sum + BigInt(item.shares) * (prices.get(item.symbol) || 0n), 0n);
            const netWorth = BigInt(account.wallet) + BigInt(account.bank) + stockValue;
            return message.reply(panel(target.username,
                '**Wallet:** ' + formatKredits(account.wallet) + '\\n' +
                '**Bank:** ' + formatKredits(account.bank) + '\\n' +
                '**Stocks:** ' + formatKredits(stockValue) + '\\n' +
                '**Net worth:** ' + formatKredits(netWorth) + '\\n' +
                '**Item types:** ' + inventory.length + '\\n' +
                '**Achievements:** ' + achievements.length
            ));
        }
        if (action === 'achievements') {
            const owned = await syncAchievements(target.id);
            return message.reply(panel(target.username + ' · Achievements',
                owned.length ? owned.map(item => '🏆 **' + item.name + '**').join('\\n') : 'No achievements unlocked yet.'
            ));
        }
        return message.reply(panel('Usage', 'Use `.profile view [@user]` or `.profile achievements [@user]`.'));
    }
};
