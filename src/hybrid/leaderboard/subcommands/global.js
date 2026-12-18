const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const { QueryTypes } = require('sequelize');
const { sequelize } = require('../../../data/models');
const { formatKredits } = require('../../../lib/economy');

function panel(title, body) {
    const box = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Global Leaderboards\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    return { components: [box], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

module.exports = {
    async execute(interactionOrMessage, args = []) {
        const isSlashCommand = interactionOrMessage.isCommand && interactionOrMessage.isCommand();
        const type = String(
            isSlashCommand
                ? interactionOrMessage.options.getString('type')
                : args[0] || ''
        ).toLowerCase();

        if (!['wallet', 'networth', 'stocks'].includes(type)) {
            return interactionOrMessage.reply(panel('Usage', 'Use `.leaderboard global wallet`, `.leaderboard global networth`, or `.leaderboard global stocks`.'));
        }

        let query;
        if (type === 'wallet') {
            query = 'SELECT "userId", "wallet", "bank", 0::numeric AS "stockValue" FROM "economy_accounts" ORDER BY CAST("wallet" AS NUMERIC) DESC LIMIT 10';
        } else if (type === 'stocks') {
            query = 'SELECT h."userId", 0::bigint AS "wallet", 0::bigint AS "bank", SUM(CAST(h."shares" AS NUMERIC) * CAST(c."currentPrice" AS NUMERIC)) AS "stockValue" FROM "stock_holdings" h JOIN "stock_companies" c ON c."symbol" = h."symbol" GROUP BY h."userId" ORDER BY "stockValue" DESC LIMIT 10';
        } else {
            query = 'SELECT a."userId", a."wallet", a."bank", COALESCE((SELECT SUM(CAST(h."shares" AS NUMERIC) * CAST(c."currentPrice" AS NUMERIC)) FROM "stock_holdings" h JOIN "stock_companies" c ON c."symbol" = h."symbol" WHERE h."userId" = a."userId"), 0)::numeric AS "stockValue" FROM "economy_accounts" a ORDER BY (CAST(a."wallet" AS NUMERIC) + CAST(a."bank" AS NUMERIC) + COALESCE((SELECT SUM(CAST(h."shares" AS NUMERIC) * CAST(c."currentPrice" AS NUMERIC)) FROM "stock_holdings" h JOIN "stock_companies" c ON c."symbol" = h."symbol" WHERE h."userId" = a."userId"), 0)) DESC LIMIT 10';
        }

        const rows = await sequelize.query(query, { type: QueryTypes.SELECT });
        if (!rows.length) return interactionOrMessage.reply(panel('Global ' + type, 'No economy accounts exist yet.'));

        const lines = rows.map((row, index) => {
            const value = type === 'wallet'
                ? BigInt(row.wallet)
                : type === 'stocks'
                    ? BigInt(row.stockValue)
                    : BigInt(row.wallet) + BigInt(row.bank) + BigInt(row.stockValue);
            const medal = ['🥇', '🥈', '🥉'][index] || '`#' + (index + 1) + '`';
            return medal + ' <@' + row.userId + '> — **' + formatKredits(value) + '**';
        });

        const response = panel(
            'Top 10 · ' + (type === 'wallet' ? 'Wallet' : type === 'stocks' ? 'Stock Portfolio Value' : 'Net Worth'),
            lines.join('\n')
        );
        if (isSlashCommand) response.ephemeral = true;
        return interactionOrMessage.reply(response);
    }
};
