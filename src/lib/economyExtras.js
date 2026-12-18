const { Transaction, Op } = require('sequelize');
const {
    EconomyAccount,
    EconomyLedger,
    EconomyItem,
    EconomyInventory,
    EconomyAchievement,
    EconomyCooldown,
    StockHolding,
    StockCompany,
    sequelize
} = require('../data/models');

const CATALOG = [
    { itemId: 'energy_drink', name: 'Energy Drink', description: 'Cuts up to 10 minutes from an active work cooldown.', category: 'consumable', price: '1200', sellPrice: '600', maxStack: 20 },
    { itemId: 'kona_soda', name: 'Kona Soda', description: 'A refreshing collectible can from Kona Soda Company.', category: 'collectible', price: '250', sellPrice: '75', maxStack: 99 },
    { itemId: 'dragon_plush', name: 'Dragon Plush', description: 'A soft little dragon for your collection.', category: 'collectible', price: '2500', sellPrice: '1000', maxStack: 25 },
    { itemId: 'neon_badge', name: 'Neon Badge', description: 'A limited-looking badge with a bright finish.', category: 'collectible', price: '5000', sellPrice: '2000', maxStack: 10 },
    { itemId: 'golden_ticket', name: 'Golden Ticket', description: 'A premium collectible for dedicated Kredits savers.', category: 'collectible', price: '10000', sellPrice: '4000', maxStack: 5 }
];

const ACHIEVEMENTS = [
    { id: 'first_income', name: 'First Paycheck', description: 'Receive your first economy reward.', check: stats => stats.income >= 1 },
    { id: 'first_transfer', name: 'Good Samaritan', description: 'Send your first Kredits transfer.', check: stats => stats.transfers >= 1 },
    { id: 'ten_transfers', name: 'Community Banker', description: 'Send 10 Kredits transfers.', check: stats => stats.transfers >= 10 },
    { id: 'first_stock', name: 'Market Debut', description: 'Buy your first stock.', check: stats => stats.stockBuys >= 1 },
    { id: 'collector', name: 'Little Collector', description: 'Own at least 3 different item types.', check: stats => stats.itemTypes >= 3 },
    { id: 'six_figures', name: 'Six Figures', description: 'Reach K100,000 in combined wallet and bank balances.', check: stats => stats.netWorth >= 100000n },
    { id: 'market_mogul', name: 'Market Mogul', description: 'Hold K100,000 or more in stock market value.', check: stats => stats.stockValue >= 100000n }
];

async function seedShop() {
    for (const item of CATALOG) {
        await EconomyItem.findOrCreate({
            where: { itemId: item.itemId },
            defaults: item
        });
    }
}

async function listShop() {
    await seedShop();
    return EconomyItem.findAll({ where: { active: true }, order: [['price', 'ASC']] });
}

async function buyItem({ userId, itemId, quantity = 1 }) {
    const count = Number(quantity);
    if (!Number.isSafeInteger(count) || count < 1 || count > 99) throw new Error('Quantity must be between 1 and 99.');
    await seedShop();

    return sequelize.transaction({ isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED }, async transaction => {
        const account = await EconomyAccount.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
        if (!account) throw new Error('Your economy account is not ready yet. Claim a reward first.');
        const item = await EconomyItem.findByPk(itemId, { transaction, lock: transaction.LOCK.UPDATE });
        if (!item || !item.active) throw new Error('That item is not available in the shop.');
        if (count > item.maxStack) throw new Error('That quantity exceeds the item stack limit.');
        const cost = BigInt(item.price) * BigInt(count);
        const wallet = BigInt(account.wallet);
        if (wallet < cost) throw new Error('You do not have enough wallet Kredits.');
        const [holding] = await EconomyInventory.findOrCreate({
            where: { userId, itemId },
            defaults: { userId, itemId, quantity: 0 },
            transaction
        });
        if (holding.quantity + count > item.maxStack) throw new Error('That purchase would exceed your inventory stack limit.');
        account.wallet = (wallet - cost).toString();
        holding.quantity += count;
        await account.save({ transaction });
        await holding.save({ transaction });
        await EconomyLedger.create({
            userId, amount: (-cost).toString(), balanceType: 'wallet',
            balanceAfter: account.wallet, type: 'shop_purchase',
            reason: 'Bought ' + count + 'x ' + item.name
        }, { transaction });
        return { item, quantity: count, total: cost.toString(), walletAfter: account.wallet };
    });
}

async function sellItem({ userId, itemId, quantity = 1 }) {
    const count = Number(quantity);
    if (!Number.isSafeInteger(count) || count < 1 || count > 99) throw new Error('Quantity must be between 1 and 99.');

    return sequelize.transaction(async transaction => {
        const account = await EconomyAccount.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
        if (!account) throw new Error('Your economy account is not ready yet.');
        const item = await EconomyItem.findByPk(itemId, { transaction });
        if (!item) throw new Error('Unknown inventory item.');
        const holding = await EconomyInventory.findOne({ where: { userId, itemId }, transaction, lock: transaction.LOCK.UPDATE });
        if (!holding || holding.quantity < count) throw new Error('You do not own that many of this item.');
        const proceeds = BigInt(item.sellPrice) * BigInt(count);
        holding.quantity -= count;
        if (holding.quantity === 0) await holding.destroy({ transaction });
        else await holding.save({ transaction });
        account.wallet = (BigInt(account.wallet) + proceeds).toString();
        await account.save({ transaction });
        await EconomyLedger.create({
            userId, amount: proceeds.toString(), balanceType: 'wallet',
            balanceAfter: account.wallet, type: 'item_sale',
            reason: 'Sold ' + count + 'x ' + item.name
        }, { transaction });
        return { item, quantity: count, total: proceeds.toString(), walletAfter: account.wallet };
    });
}

async function useItem({ userId, itemId }) {
    if (itemId !== 'energy_drink') throw new Error('That item cannot be used yet.');
    return sequelize.transaction(async transaction => {
        const holding = await EconomyInventory.findOne({ where: { userId, itemId }, transaction, lock: transaction.LOCK.UPDATE });
        if (!holding || holding.quantity < 1) throw new Error('You do not have an Energy Drink.');
        const cooldown = await EconomyCooldown.findOne({
            where: { userId, action: 'work' },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        if (!cooldown || new Date(cooldown.nextAvailableAt).getTime() <= Date.now()) {
            throw new Error('You have no active work cooldown to reduce.');
        }
        const reduced = Math.max(Date.now(), new Date(cooldown.nextAvailableAt).getTime() - 10 * 60 * 1000);
        cooldown.nextAvailableAt = new Date(reduced);
        await cooldown.save({ transaction });
        holding.quantity -= 1;
        if (holding.quantity === 0) await holding.destroy({ transaction });
        else await holding.save({ transaction });
        return { nextAvailableAt: cooldown.nextAvailableAt };
    });
}

async function getInventory(userId) {
    const rows = await EconomyInventory.findAll({ where: { userId }, order: [['itemId', 'ASC']] });
    const items = await EconomyItem.findAll({ where: { itemId: rows.map(row => row.itemId) } });
    const byId = new Map(items.map(item => [item.itemId, item]));
    return rows.map(row => ({ item: byId.get(row.itemId), quantity: row.quantity })).filter(row => row.item);
}

async function syncAchievements(userId) {
    const account = await EconomyAccount.findByPk(userId);
    if (!account) return [];
    const [income, transfers, stockBuys, inventory, holdings, companies] = await Promise.all([
        EconomyLedger.count({ where: { userId, type: { [Op.in]: ['daily_reward', 'weekly_reward', 'work_reward'] } } }),
        EconomyLedger.count({ where: { userId, type: 'transfer_out' } }),
        EconomyLedger.count({ where: { userId, type: 'stock_buy' } }),
        EconomyInventory.findAll({ where: { userId } }),
        StockHolding.findAll({ where: { userId } }),
        StockCompany.findAll()
    ]);
    const prices = new Map(companies.map(company => [company.symbol, BigInt(company.currentPrice)]));
    const stockValue = holdings.reduce((sum, holding) => sum + BigInt(holding.shares) * (prices.get(holding.symbol) || 0n), 0n);
    const stats = {
        income,
        transfers,
        stockBuys,
        itemTypes: inventory.length,
        netWorth: BigInt(account.wallet) + BigInt(account.bank),
        stockValue
    };
    for (const achievement of ACHIEVEMENTS) {
        if (!achievement.check(stats)) continue;
        await EconomyAchievement.findOrCreate({
            where: { userId, achievementId: achievement.id },
            defaults: { userId, achievementId: achievement.id }
        });
    }
    const owned = await EconomyAchievement.findAll({ where: { userId }, order: [['unlockedAt', 'ASC']] });
    const byId = new Map(ACHIEVEMENTS.map(item => [item.id, item]));
    return owned.map(row => ({ ...byId.get(row.achievementId), unlockedAt: row.unlockedAt })).filter(item => item.id);
}


async function safeSyncAchievements(userId) {
    try {
        return await syncAchievements(userId);
    } catch (error) {
        console.error('[ECONOMY] Achievement sync failed:', error.message);
        return [];
    }
}

module.exports = {
    CATALOG,
    ACHIEVEMENTS,
    seedShop,
    listShop,
    buyItem,
    sellItem,
    useItem,
    getInventory,
    syncAchievements,
    safeSyncAchievements
};
