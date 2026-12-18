const { Transaction } = require('sequelize');
const {
    EconomyAccount,
    EconomyLedger,
    StockCompany,
    StockHolding,
    StockMarketMaker
} = require('../data/models');

const PORTFOLIO_CAP = 300000n;
const MAKER_ID = 'KMA';

function integer(value) {
    try { return BigInt(value); } catch { throw new Error('Invalid whole-number value.'); }
}

async function lockedAccount(userId, transaction) {
    await EconomyAccount.findOrCreate({
        where: { userId },
        defaults: { userId, wallet: '0', bank: '0' },
        transaction
    });
    return EconomyAccount.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
}

async function tradeStock({ userId, symbol, shares, side }) {
    const quantity = integer(shares);
    if (quantity <= 0n || quantity > 1000000n) throw new Error('Share quantity must be between 1 and 1,000,000.');
    if (!['buy', 'sell'].includes(side)) throw new Error('Invalid trade side.');
    const ticker = String(symbol || '').toUpperCase();

    return StockCompany.sequelize.transaction({
        isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED
    }, async transaction => {
        const account = await lockedAccount(userId, transaction);
        const company = await StockCompany.findByPk(ticker, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        if (!company) throw new Error('That stock ticker is not listed.');

        const maker = await StockMarketMaker.findByPk(MAKER_ID, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        if (!maker) throw new Error('The virtual market maker is not initialized.');

        let holding = await StockHolding.findOne({
            where: { userId, symbol: ticker },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        if (!holding && side === 'buy') {
            holding = await StockHolding.create({ userId, symbol: ticker, shares: '0', averageCost: '0' }, { transaction });
        }

        const price = integer(company.currentPrice);
        const gross = price * quantity;
        const inventory = { ...(maker.inventory || {}) };
        const makerShares = integer(inventory[ticker] || '0');
        const wallet = integer(account.wallet || '0');
        const referenceId = require('crypto').randomUUID();

        if (side === 'buy') {
            if (wallet < gross) throw new Error('You do not have enough wallet Kredits.');
            if (makerShares < quantity) throw new Error('The Kona Market Authority is temporarily out of shares for this company.');

            const holdings = await StockHolding.findAll({ where: { userId }, transaction });
            const allCompanies = await StockCompany.findAll({ transaction });
            const prices = new Map(allCompanies.map(item => [item.symbol, integer(item.currentPrice)]));
            const currentValue = holdings.reduce((sum, item) => {
                return sum + integer(item.shares) * (prices.get(item.symbol) || 0n);
            }, 0n);
            if (currentValue + gross > PORTFOLIO_CAP) {
                throw new Error('This purchase would exceed your K300,000 total portfolio limit.');
            }

            const oldShares = integer(holding.shares);
            const oldCost = integer(holding.averageCost);
            const newShares = oldShares + quantity;
            const newAverage = ((oldShares * oldCost) + gross) / newShares;
            holding.shares = newShares.toString();
            holding.averageCost = newAverage.toString();
            await holding.save({ transaction });

            account.wallet = (wallet - gross).toString();
            await account.save({ transaction });
            maker.cashBalance = (integer(maker.cashBalance) + gross).toString();
            inventory[ticker] = (makerShares - quantity).toString();
            maker.inventory = inventory;
            await maker.save({ transaction });

            await EconomyLedger.create({
                userId, amount: (-gross).toString(), balanceType: 'wallet',
                balanceAfter: account.wallet, type: 'stock_buy',
                reason: 'Bought ' + quantity.toString() + ' shares of ' + ticker,
                referenceId
            }, { transaction });
        } else {
            if (!holding || integer(holding.shares) < quantity) throw new Error('You do not own enough shares to sell.');
            if (integer(maker.cashBalance) < gross) throw new Error('The Kona Market Authority currently has insufficient liquidity to buy this position.');

            const remaining = integer(holding.shares) - quantity;
            if (remaining === 0n) await holding.destroy({ transaction });
            else {
                holding.shares = remaining.toString();
                await holding.save({ transaction });
            }

            account.wallet = (wallet + gross).toString();
            await account.save({ transaction });
            maker.cashBalance = (integer(maker.cashBalance) - gross).toString();
            inventory[ticker] = (makerShares + quantity).toString();
            maker.inventory = inventory;
            await maker.save({ transaction });

            await EconomyLedger.create({
                userId, amount: gross.toString(), balanceType: 'wallet',
                balanceAfter: account.wallet, type: 'stock_sell',
                reason: 'Sold ' + quantity.toString() + ' shares of ' + ticker,
                referenceId
            }, { transaction });
        }

        return {
            side,
            symbol: ticker,
            shares: quantity.toString(),
            unitPrice: price.toString(),
            total: gross.toString(),
            walletAfter: account.wallet
        };
    });
}

module.exports = { tradeStock, PORTFOLIO_CAP };
