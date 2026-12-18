const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    MessageFlags
} = require('discord.js');
const config = require('../../config');
const { getAccount, moveFunds, transferKredits, adjustWallet, getHistory, formatKredits } = require('../../lib/economy');
const { safeSyncAchievements: syncAchievements } = require('../../lib/economyExtras');

const COLOR = 0x2B2D31;

function panel(title, body) {
    const container = new ContainerBuilder().setAccentColor(COLOR)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Economy\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    return { components: [container], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

function parseAmount(value) {
    const raw = String(value || '').replace(/,/g, '');
    if (!/^\d{1,15}$/.test(raw)) return null;
    const amount = BigInt(raw);
    return amount > 0n ? amount.toString() : null;
}

module.exports = {
    name: 'economy',
    aliases: ['econ'],
    description: 'Global Kredits economy — wallet, bank, transfers and history.',
    async execute(message, args = []) {
        const sub = String(args[0] || '').toLowerCase();
        const userId = message.author.id;

        if (!sub) {
            return message.reply(panel('Economy Commands',
                '**.economy balance view [@user]** — View a global wallet and bank.\n' +
                '**.economy bank view** — View your bank balance.\n' +
                '**.economy bank deposit <amount>** — Move wallet Kredits into your bank.\n' +
                '**.economy bank withdraw <amount>** — Move bank Kredits into your wallet.\n' +
                '**.economy pay send @user <amount>** — Send Kredits to another user.\n' +
                '**.economy history view [@user]** — View recent account transactions.\n' +
                '**.economy info view** — Learn about global Kredits.\n' +
                '**.economy admin add @user <amount> <reason>** — Owner-only wallet credit.\n' +
                '**.economy admin remove @user <amount> <reason>** — Owner-only wallet debit.\n\n' +
                '**.daily claim / streak** — Global daily reward and streak.\n' +
                '**.weekly claim** — Global weekly reward.\n' +
                '**.work start / jobs** — Earn Kredits through work.\n' +
                '**.shop browse / buy <item-id> [quantity]** — Buy global shop items.\n' +
                '**.inventory view / use / sell** — Manage your items.\n' +
                '**.stocks market view / buy / sell / history** — Trade global stocks.\n' +
                '**.profile view [@user]** — View an economy profile.\n' +
                '**.achievements view** — View unlocked milestones.\n' +
                '**.leaderboard global wallet / networth / stocks** — View global rankings.\n\n' +
                '-# Balances are shared across every server. Server administrators cannot edit user balances.'
            ));
        }

        if (sub === 'balance') {
            if (String(args[1] || '').toLowerCase() !== 'view') {
                return message.reply(panel('Usage', 'Use `.economy balance view [@user]`.'));
            }
            const target = message.mentions.users.first() || message.author;
            const account = await getAccount(target.id);
            const wallet = BigInt(account.wallet || 0);
            const bank = BigInt(account.bank || 0);
            return message.reply(panel('Account Balance',
                '**Account:** ' + target.username + '\n' +
                '**Wallet:** ' + formatKredits(wallet) + '\n' +
                '**Bank:** ' + formatKredits(bank) + '\n' +
                '**Total:** ' + formatKredits(wallet + bank) + '\n\n' +
                '-# Global account · One account across all Kona servers.'
            ));
        }

        if (sub === 'bank') {
            const action = String(args[1] || '').toLowerCase();
            if (action === 'view') {
                const account = await getAccount(userId);
                return message.reply(panel('Bank Balance', '**Available in bank:** ' + formatKredits(account.bank)));
            }
            if (action === 'deposit' || action === 'withdraw') {
                const amount = parseAmount(args[2]);
                if (!amount) return message.reply(panel('Invalid Amount', 'Enter a whole-number Kredits amount greater than zero.'));
                const from = action === 'deposit' ? 'wallet' : 'bank';
                const to = action === 'deposit' ? 'bank' : 'wallet';
                try {
                    await moveFunds({
                        userId, amount, from, to,
                        type: action,
                        reason: action === 'deposit' ? 'Wallet deposit' : 'Bank withdrawal'
                    });
                } catch (error) {
                    return message.reply(panel('Transaction Rejected', error.message));
                }
                return message.reply(panel(action === 'deposit' ? 'Deposit Complete' : 'Withdrawal Complete',
                    formatKredits(amount) + ' moved from **' + from + '** to **' + to + '**.'
                ));
            }
            return message.reply(panel('Usage', 'Use `.economy bank view`, `.economy bank deposit <amount>`, or `.economy bank withdraw <amount>`.'));
        }

        if (sub === 'pay') {
            if (String(args[1] || '').toLowerCase() !== 'send') {
                return message.reply(panel('Usage', 'Use `.economy pay send @user <amount>`.'));
            }
            const recipient = message.mentions.users.first();
            const amount = parseAmount(args[3]);
            if (!recipient || recipient.bot || !amount) {
                return message.reply(panel('Invalid Transfer', 'Mention a real user and provide a whole-number amount. Example: `.economy pay send @user 500`.'));
            }
            try {
                await transferKredits({ senderId: userId, recipientId: recipient.id, amount });
                await syncAchievements(userId);
                await syncAchievements(recipient.id);
            } catch (error) {
                return message.reply(panel('Transfer Rejected', error.message));
            }
            return message.reply(panel('Transfer Complete',
                'Sent **' + formatKredits(amount) + '** to **' + recipient.username + '**.\n' +
                'The transfer has been recorded in both users’ transaction histories.'
            ));
        }

        if (sub === 'history') {
            if (String(args[1] || '').toLowerCase() !== 'view') {
                return message.reply(panel('Usage', 'Use `.economy history view [@user]`.'));
            }
            const target = message.mentions.users.first() || message.author;
            if (target.id !== userId && userId !== config.OWNER_ID) {
                return message.reply(panel('Private History', 'You can only view your own transaction history.'));
            }
            const entries = await getHistory(target.id, 10);
            const lines = entries.length ? entries.map(entry => {
                const amount = BigInt(entry.amount);
                const sign = amount > 0n ? '+' : '';
                return '`' + entry.createdAt.toISOString().slice(0, 16).replace('T', ' ') + ' UTC` · **' +
                    sign + formatKredits(amount).replace('K', 'K') + '** · ' + entry.type + ' (' + entry.balanceType + ')';
            }) : ['No transactions recorded yet.'];
            return message.reply(panel('Transaction History', lines.join('\n')));
        }

        if (sub === 'admin') {
            if (userId !== config.OWNER_ID) {
                return message.reply(panel('Owner Only', 'Only the Kona bot owner can make audited economy adjustments. Server owners and server administrators cannot add or remove Kredits.'));
            }
            const action = String(args[1] || '').toLowerCase();
            const target = message.mentions.users.first();
            const amount = parseAmount(args[3]);
            const reason = args.slice(4).join(' ').trim();
            if (!['add', 'remove'].includes(action) || !target || target.bot || !amount || reason.length < 3) {
                return message.reply(panel('Usage', 'Use `.economy admin add @user <amount> <reason>` or `.economy admin remove @user <amount> <reason>`.'));
            }
            let result;
            try {
                result = await adjustWallet({
                    userId: target.id,
                    amount,
                    direction: action,
                    reason,
                    actorId: userId
                });
            } catch (error) {
                return message.reply(panel('Adjustment Rejected', error.message));
            }
            return message.reply(panel('Wallet Adjustment Recorded',
                '**Action:** ' + action + '\\n**User:** ' + target.username + '\\n**Amount:** ' + formatKredits(amount) +
                '\\n**New wallet:** ' + formatKredits(result.balanceAfter) + '\\n**Reason:** ' + reason +
                '\\n\\n-# Recorded in the append-only ledger with your owner ID.'
            ));
        }

        if (sub === 'info') {
            if (String(args[1] || '').toLowerCase() !== 'view') {
                return message.reply(panel('Usage', 'Use `.economy info view`.'));
            }
            return message.reply(panel('Global Kredits',
                '**Currency:** Kredits (K)\n' +
                '**Scope:** Global — shared across all servers.\n' +
                '**Wallet and bank:** Separate balances.\n' +
                '**Transfers:** Global user-to-user transfers.\n' +
                '**Administration:** Only the Kona bot owner may receive audited economy-management permissions. Server admins have no balance-editing privileges.\n\n' +
                '-# Available systems: rewards, work, shop, inventory, stocks, profiles, achievements and leaderboards.'
            ));
        }

        return message.reply(panel('Unknown Subcommand', 'Run `.economy` to see the available subcommands.'));
    }
};
