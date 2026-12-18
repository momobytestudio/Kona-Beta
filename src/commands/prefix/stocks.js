const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    MessageFlags,
    MediaGalleryBuilder,
    MediaGalleryItemBuilder
} = require('discord.js');
const { Op } = require('sequelize');
const config = require('../../config');
const { createPaginationSession } = require('../../lib/pagination');
const { StockCompany, StockHolding, StockPriceHistory, StockMarketMaker, EconomyLedger } = require('../../data/models');
const { formatKredits } = require('../../lib/economy');
const { tradeStock, PORTFOLIO_CAP } = require('../../lib/stockTrading');
const { safeSyncAchievements: syncAchievements } = require('../../lib/economyExtras');

function panel(title, body, chartImage = null) {
    const container = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Stock Exchange\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));
    if (chartImage) {
        container.addMediaGalleryComponents(
            new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(chartImage))
        );
    }
    return { components: [container], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

function movement(current, previous) {
    const now = BigInt(current);
    const before = BigInt(previous);
    const difference = now - before;
    const percent = before === 0n ? 0 : Number(difference) / Number(before) * 100;
    const arrow = difference > 0n ? '↗' : difference < 0n ? '↘' : '→';
    return arrow + ' ' + (difference > 0n ? '+' : '') + percent.toFixed(2) + '%';
}

module.exports = {
    name: 'stocks',
    aliases: ['stock', 'exchange'],
    description: 'View Kona’s global stock exchange.',
    async execute(message, args = []) {
        const section = String(args[0] || '').toLowerCase();
        const action = String(args[1] || '').toLowerCase();

        // Short owner-only KMA inspection commands.
        const kmaAction = ({ view: 'view', inv: 'inventory', hi: 'history' })[section];
        if (kmaAction) {
            if (message.author.id !== String(config.OWNER_ID)) {
                return message.reply(panel('Restricted', 'KMA inspection commands are reserved for the bot owner.'));
            }
            const maker = await StockMarketMaker.findByPk('KMA');
            if (!maker) return message.reply(panel('KMA Offline', 'The Kona Market Authority has not initialized yet.'));
            const cash = BigInt(maker.cashBalance || '0');
            const inventory = maker.inventory || {};
            const companies = await StockCompany.findAll({ order: [['symbol', 'ASC']] });

            if (kmaAction === 'view') {
                const totalShares = Object.values(inventory).reduce((sum, value) => sum + BigInt(value || '0'), 0n);
                return message.reply(panel('Kona Market Authority', 
                    '**Status:** Initialized\n' +
                    '**Cash liquidity:** ' + formatKredits(cash) + '\n' +
                    '**Reserve shares:** ' + totalShares.toLocaleString('en-US') + '\n' +
                    '**Last rebalance:** ' + (maker.lastRebalancedAt ? '<t:' + Math.floor(new Date(maker.lastRebalancedAt).getTime() / 1000) + ':R>' : 'Not recorded') +
                    '\n\n-# KMA executes trades when users buy from or sell to the exchange.'
                ));
            }

            if (kmaAction === 'inventory') {
                const lines = companies.map(company => '**' + company.symbol + '** · ' +
                    BigInt(inventory[company.symbol] || '0').toLocaleString('en-US') + ' shares');
                return message.reply(panel('KMA Reserve Inventory', lines.join('\n') || 'No listed inventory.'));
            }

            const activity = await EconomyLedger.findAll({
                where: {
                    type: { [Op.in]: ['stock_buy', 'stock_sell'] }
                },
                order: [['createdAt', 'DESC']],
                limit: 10
            });
            const lines = activity.map(entry =>
                '<t:' + Math.floor(new Date(entry.createdAt).getTime() / 1000) + ':R> · ' +
                (entry.type === 'stock_buy' ? 'KMA sold' : 'KMA bought') + ' · ' +
                entry.reason + ' · ' + formatKredits(BigInt(entry.amount) < 0n ? -BigInt(entry.amount) : BigInt(entry.amount))
            );
            return message.reply(panel('KMA Recent Trade Activity', lines.join('\n') || 'No KMA trades have been recorded yet.'));
        }

        if (!section) {
            return message.reply(panel('Exchange Commands',
                '**.stocks market view** — View all 10 listed companies.\n' +
                '**.stocks stock view <symbol>** — View a company’s current price.\n' +
                '**.stocks history view <symbol>** — View recent hourly prices.\n' +
                '**.stocks portfolio view** — View your stock holdings.\n' +
                '**.stocks buy <symbol> <shares>** — Buy shares from the virtual market maker.\n' +
                '**.stocks sell <symbol> <shares>** — Sell shares to the virtual market maker.\n\n' +
                '-# Global market · Prices update hourly · Maximum purchase value: K300,000 at the time of buying.'
            ));
        }

        if (section === 'buy' || section === 'sell') {
            const symbol = String(args[1] || '').toUpperCase();
            const shares = String(args[2] || '');
            if (!symbol || !/^\d{1,7}$/.test(shares) || BigInt(shares) <= 0n) {
                return message.reply(panel('Usage', 'Use `.stocks ' + section + ' <symbol> <shares>`.'));
            }
            let result;
            try {
                result = await tradeStock({ userId: message.author.id, symbol, shares, side: section });
                await syncAchievements(message.author.id);
            } catch (error) {
                return message.reply(panel('Trade Rejected', error.message));
            }
            return message.reply(panel(section === 'buy' ? 'Shares Purchased' : 'Shares Sold',
                '**Company:** ' + result.symbol + '\n' +
                '**Shares:** ' + BigInt(result.shares).toLocaleString('en-US') + '\n' +
                '**Price per share:** ' + formatKredits(result.unitPrice) + '\n' +
                '**Trade total:** ' + formatKredits(result.total) + '\n' +
                '**Wallet after trade:** ' + formatKredits(result.walletAfter) + '\n\n' +
                '-# New purchases are limited to a K300,000 portfolio value at trade time (market gains can exceed it): ' + formatKredits(PORTFOLIO_CAP) + '.'
            ));
        }

        if (section === 'market' && action === 'view') {
            const companies = await StockCompany.findAll({ order: [['symbol', 'ASC']] });
            if (!companies.length) return message.reply(panel('Market Starting', 'The exchange is initializing. Try again shortly.'));

            const marketDirection = companies.reduce((sum, company) =>
                sum + (BigInt(company.currentPrice) - BigInt(company.previousPrice)), 0n
            );
            const marketChart = marketDirection >= 0n ? 'https://cdn.discordapp.com/attachments/1522091808543342643/1583493010111463547/Untitled8_20261218215923.png?ex=6b269649&is=6b2544c9&hm=6617a9f048f2b18ac137f06ba3d121d05acedeb376b4fafaeb3ffb89a19d716f&' : 'https://cdn.discordapp.com/attachments/1522091808543342643/1583493082748297346/Untitled8_20261218220034.png?ex=6b26965a&is=6b2544da&hm=0d37c87b74ebcb81c316571f316131fae6b267a157b804d01efa87db743a1017&';

            return createPaginationSession({
                interactionOrMessage: message,
                pages: companies,
                totalPages: companies.length,
                userId: message.author.id,
                timeout: 120000,
                renderPage: async (pageIndex, company) => {
                    const body =
                        '**Ticker:** ' + company.symbol + '\n' +
                        '**Sector:** ' + company.sector + '\n' +
                        '**Current price:** ' + formatKredits(company.currentPrice) + '\n' +
                        '**Hourly movement:** ' + movement(company.currentPrice, company.previousPrice) + '\n' +
                        '**Last market update:** ' + (company.lastUpdatedAt ? '<t:' + Math.floor(new Date(company.lastUpdatedAt).getTime() / 1000) + ':R>' : 'Pending') +
                        '\n\n-# Hourly updates · KMA provides virtual market liquidity · Stock ' + (pageIndex + 1) + '/' + companies.length + '.';
                    return panel(company.name + ' · ' + company.symbol, body, marketChart).components[0];
                },
            }).renderInitial();
        }
        if (section === 'stock' && action === 'view') {
            const symbol = String(args[2] || '').toUpperCase();
            if (!symbol) return message.reply(panel('Usage', 'Use `.stocks stock view <symbol>`.'));
            const company = await StockCompany.findByPk(symbol);
            if (!company) return message.reply(panel('Unknown Stock', 'That ticker is not listed. Run `.stocks market view`.'));
            const latest = await StockPriceHistory.findOne({ where: { symbol }, order: [['marketHour', 'DESC']] });
            return message.reply(panel(company.name,
                '**Ticker:** ' + company.symbol + '\n' +
                '**Sector:** ' + company.sector + '\n' +
                '**Current price:** ' + formatKredits(company.currentPrice) + '\n' +
                '**Last hourly movement:** ' + movement(company.currentPrice, company.previousPrice) + '\n' +
                '**Last market update:** ' + (company.lastUpdatedAt ? '<t:' + Math.floor(new Date(company.lastUpdatedAt).getTime() / 1000) + ':R>' : 'Pending') +
                (latest ? '\n**Recorded hourly price:** ' + formatKredits(latest.price) : '')
            ));
        }

        if (section === 'history' && action === 'view') {
            const symbol = String(args[2] || '').toUpperCase();
            if (!symbol) return message.reply(panel('Usage', 'Use `.stocks history view <symbol>`.'));
            const company = await StockCompany.findByPk(symbol);
            if (!company) return message.reply(panel('Unknown Stock', 'That ticker is not listed.'));
            const history = await StockPriceHistory.findAll({
                where: { symbol },
                order: [['marketHour', 'DESC']],
                limit: 12
            });
            const lines = history.length ? history.reverse().map(point =>
                '`' + new Date(point.marketHour).toISOString().slice(0, 16).replace('T', ' ') + ' UTC` — ' +
                formatKredits(point.price) + ' (' + Number(point.changePercent).toFixed(2) + '%)'
            ) : ['No hourly history has been recorded yet.'];
            return message.reply(panel(company.name + ' · Hourly History', lines.join('\n')));
        }

        if (section === 'portfolio' && action === 'view') {
            const holdings = await StockHolding.findAll({ where: { userId: message.author.id } });
            if (!holdings.length) return message.reply(panel('Your Portfolio', 'You do not own any shares yet.'));
            const companies = await StockCompany.findAll();
            const bySymbol = new Map(companies.map(company => [company.symbol, company]));
            let total = 0n;
            const lines = holdings.map(holding => {
                const company = bySymbol.get(holding.symbol);
                const price = BigInt(company?.currentPrice || 0);
                const shares = BigInt(holding.shares);
                const value = price * shares;
                total += value;
                return '**' + holding.symbol + '** · ' + shares.toLocaleString('en-US') +
                    ' shares · ' + formatKredits(value) + ' current value';
            });
            return message.reply(panel('Your Portfolio',
                lines.join('\n') + '\n\n**Total market value:** ' + formatKredits(total) +
                '\n**Portfolio cap:** K300,000'
            ));
        }

        return message.reply(panel('Unknown Subcommand', 'Run `.stocks` to see available subcommands.'));
    }
};
