const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const { sequelize } = require('../../data/models');
const { QueryTypes } = require('sequelize');
const { formatKredits } = require('../../lib/economy');

function panel(title, body) {
    const box = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Global Leaderboards\\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    return { components: [box], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

module.exports = {
    name: 'leaderboard',
    aliases: ['lb', 'top'],
    description: 'View global Kredits leaderboards.',
    async execute(message, args = []) {
        if (String(args[0] || '').toLowerCase() !== 'global') {
            return message.reply(panel('Usage', 'Use `.leaderboard global wallet` or `.leaderboard global networth`.'));
        }
        const type = String(args[1] || 'networth').toLowerCase();
        if (!['wallet', 'networth'].includes(type)) {
            return message.reply(panel('Usage', 'Choose `wallet` or `networth`.'));
        }
        const order = type === 'wallet'
            ? 'CAST("wallet" AS NUMERIC) DESC'
            : '(CAST("wallet" AS NUMERIC) + CAST("bank" AS NUMERIC)) DESC';
        const rows = await sequelize.query(
            'SELECT "userId", "wallet", "bank" FROM "economy_accounts" ORDER BY ' + order + ' LIMIT 10',
            { type: QueryTypes.SELECT }
        );
        if (!rows.length) return message.reply(panel('Global ' + type, 'No economy accounts exist yet.'));
        const lines = rows.map((row, index) => {
            const value = type === 'wallet' ? BigInt(row.wallet) : BigInt(row.wallet) + BigInt(row.bank);
            const medal = ['🥇', '🥈', '🥉'][index] || '`#' + (index + 1) + '`';
            return medal + ' <@' + row.userId + '> — **' + formatKredits(value) + '**';
        });
        return message.reply(panel('Top 10 · ' + (type === 'wallet' ? 'Wallet' : 'Net Worth'), lines.join('\\n')));
    }
};
