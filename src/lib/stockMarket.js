const { Transaction } = require('sequelize');
const {
    StockCompany,
    StockPriceHistory,
    StockMarketMaker
} = require('../data/models');

const COMPANIES = [
    { symbol: 'KSC', name: 'Kona Soda Company', sector: 'Food & Beverage', price: 35 },
    { symbol: 'NVT', name: 'NovaTech Industries', sector: 'Technology', price: 80 },
    { symbol: 'APX', name: 'Apex Motors', sector: 'Automotive', price: 125 },
    { symbol: 'SKY', name: 'Skyline Properties', sector: 'Real Estate', price: 200 },
    { symbol: 'PFX', name: 'PixelForge Studios', sector: 'Gaming', price: 45 },
    { symbol: 'STG', name: 'Sterling Financial Group', sector: 'Finance', price: 300 },
    { symbol: 'SKB', name: 'Skybound Airlines', sector: 'Transportation', price: 65 },
    { symbol: 'HLC', name: 'Helios Energy Corp.', sector: 'Energy', price: 90 },
    { symbol: 'VLA', name: 'Velvet Avenue', sector: 'Fashion', price: 55 },
    { symbol: 'ORB', name: 'Orbit Communications', sector: 'Telecommunications', price: 110 }
];

const MARKET_MAKER_ID = 'KMA';
const INITIAL_MARKET_MAKER_CASH = '50000000';
const INITIAL_INVENTORY_PER_STOCK = '100000';
let timer = null;
let tickInProgress = false;

function hourBucket(date = new Date()) {
    return new Date(Math.floor(date.getTime() / 3600000) * 3600000);
}

async function initializeMarket() {
    const initialBucket = hourBucket();
    for (const company of COMPANIES) {
        const [stockRecord, created] = await StockCompany.findOrCreate({
            where: { symbol: company.symbol },
            defaults: {
                symbol: company.symbol,
                name: company.name,
                sector: company.sector,
                currentPrice: String(company.price),
                previousPrice: String(company.price),
                minPrice: String(Math.max(1, Math.floor(company.price / 4))),
                maxPrice: String(company.price * 5),
                lastUpdatedAt: initialBucket
            }
        });
        await StockCompany.update({
            minPrice: String(Math.max(1, Math.floor(company.price / 4))),
            maxPrice: String(company.price * 5)
        }, { where: { symbol: company.symbol } });
        if (created) {
            await StockPriceHistory.findOrCreate({
                where: { symbol: company.symbol, marketHour: initialBucket },
                defaults: {
                    symbol: company.symbol,
                    price: String(company.price),
                    previousPrice: String(company.price),
                    changePercent: '0.0000',
                    marketHour: initialBucket
                }
            });
        }
    }

    const inventory = Object.fromEntries(COMPANIES.map(company => [company.symbol, INITIAL_INVENTORY_PER_STOCK]));
    await StockMarketMaker.findOrCreate({
        where: { id: MARKET_MAKER_ID },
        defaults: {
            id: MARKET_MAKER_ID,
            cashBalance: INITIAL_MARKET_MAKER_CASH,
            inventory
        }
    });

    await tickMarket();
    if (!timer) {
        timer = setInterval(() => {
            tickMarket().catch(error => console.error('[STOCK MARKET] Hourly tick failed:', error.message));
        }, 60 * 1000);
        timer.unref?.();
    }
}

async function tickMarket(now = new Date()) {
    if (tickInProgress) return false;
    tickInProgress = true;
    try {
        const bucket = hourBucket(now);
        return await StockCompany.sequelize.transaction({
            isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED
        }, async transaction => {
            const companies = await StockCompany.findAll({
                order: [['symbol', 'ASC']],
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            for (const company of companies) {
                if (company.lastUpdatedAt && new Date(company.lastUpdatedAt) >= bucket) continue;
                const previous = BigInt(company.currentPrice);
                const baseline = BigInt(COMPANIES.find(item => item.symbol === company.symbol)?.price || Number(previous));
                const randomBasisPoints = Math.floor(Math.random() * 501) - 250;
                const reversionBasisPoints = Number(((baseline - previous) * 10000n / baseline) / 100n);
                const basisPoints = randomBasisPoints + reversionBasisPoints;
                let next = previous + (previous * BigInt(basisPoints) / 10000n);
                if (next < BigInt(company.minPrice)) next = BigInt(company.minPrice);
                if (next > BigInt(company.maxPrice)) next = BigInt(company.maxPrice);
                if (next < 1n) next = 1n;

                const change = previous === 0n ? 0 : Number(next - previous) / Number(previous) * 100;
                company.previousPrice = previous.toString();
                company.currentPrice = next.toString();
                company.lastUpdatedAt = bucket;
                await company.save({ transaction });

                await StockPriceHistory.findOrCreate({
                    where: { symbol: company.symbol, marketHour: bucket },
                    defaults: {
                        symbol: company.symbol,
                        price: next.toString(),
                        previousPrice: previous.toString(),
                        changePercent: change.toFixed(4),
                        marketHour: bucket
                    },
                    transaction
                });
            }
            return true;
        });
    } finally {
        tickInProgress = false;
    }
}

async function getMarket() {
    return StockCompany.findAll({ order: [['symbol', 'ASC']] });
}

module.exports = { COMPANIES, initializeMarket, tickMarket, getMarket, hourBucket };
