const { RPGCharacter, RPGItem, RPGInventory, RPGQuest, EconomyAccount, EconomyLedger, sequelize } = require('../data/models');
const rpg = require('./rpg');

const MAX_TEST_WALLET = 9000000000000000000n;

function validUserId(value) {
    if (!/^\d{17,20}$/.test(String(value))) throw new Error('Invalid Discord user ID.');
}

async function setKredits(userId, actorId, mode) {
    validUserId(userId);
    if (!['max', 'reset'].includes(mode)) throw new Error('Unknown Kredits test mode.');
    const target = mode === 'max' ? MAX_TEST_WALLET : 0n;

    return sequelize.transaction(async transaction => {
        await EconomyAccount.findOrCreate({
            where: { userId },
            defaults: { userId, wallet: '0', bank: '0' },
            transaction
        });
        const account = await EconomyAccount.findByPk(userId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        if (!account) throw new Error('Could not load the target economy account.');

        const current = BigInt(account.wallet || 0);
        const difference = target - current;
        if (difference !== 0n) {
            account.wallet = target.toString();
            await account.save({ transaction });
            await EconomyLedger.create({
                userId,
                amount: difference.toString(),
                balanceType: 'wallet',
                balanceAfter: target.toString(),
                type: difference > 0n ? 'owner_add' : 'owner_remove',
                reason: mode === 'max'
                    ? 'Owner RPG test toolkit: maximum wallet'
                    : 'Owner RPG test toolkit: wallet reset',
                actorId
            }, { transaction });
        }
        return target.toString();
    });
}

async function listItems() {
    await rpg.seed();
    return RPGItem.findAll({ order: [['rarity', 'ASC'], ['name', 'ASC']] });
}

async function grantItem(userId, itemId, quantity = 1) {
    validUserId(userId);
    await rpg.seed();
    const item = await RPGItem.findByPk(String(itemId).toLowerCase());
    if (!item) throw new Error('Unknown item ID. Use .rpgtest items to see available IDs.');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10000) {
        throw new Error('Quantity must be between 1 and 10,000.');
    }
    return sequelize.transaction(async transaction => {
        await RPGInventory.findOrCreate({
            where: { userId, itemId: item.itemId },
            defaults: { userId, itemId: item.itemId, quantity: 0 },
            transaction
        });
        const locked = await RPGInventory.findOne({
            where: { userId, itemId: item.itemId },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        locked.quantity = Number(locked.quantity) + quantity;
        await locked.save({ transaction });
        return { item, quantity: locked.quantity };
    });
}

async function setPity(userId, pity, guaranteedFeatured) {
    validUserId(userId);
    if (!Number.isInteger(pity) || pity < 0 || pity > 49) {
        throw new Error('Pity must be between 0 and 49. Set it to 49 to test the next-pull hard pity.');
    }
    return sequelize.transaction(async transaction => {
        await RPGCharacter.findOrCreate({
            where: { userId },
            defaults: { userId },
            transaction
        });
        const character = await RPGCharacter.findByPk(userId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        character.pity = pity;
        if (typeof guaranteedFeatured === 'boolean') character.guaranteedFeatured = guaranteedFeatured;
        await character.save({ transaction });
        return character;
    });
}

async function setCharacter(userId, level, xp = 0) {
    validUserId(userId);
    if (!Number.isInteger(level) || level < 1 || level > 100) {
        throw new Error('Level must be between 1 and 100.');
    }
    const xpLimit = 100 + (level - 1) * 75;
    if (!Number.isInteger(xp) || xp < 0 || xp >= xpLimit) {
        throw new Error('XP must be between 0 and ' + (xpLimit - 1) + ' for this level.');
    }
    await rpg.seed();
    return sequelize.transaction(async transaction => {
        await RPGCharacter.findOrCreate({
            where: { userId },
            defaults: { userId },
            transaction
        });
        const character = await RPGCharacter.findByPk(userId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        const equipped = await RPGInventory.findAll({
            where: { userId, equipped: true },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        const definitions = await RPGItem.findAll({
            where: { itemId: equipped.map(item => item.itemId) },
            transaction
        });
        character.level = level;
        character.xp = String(xp);
        character.maxHp = 100 + (level - 1) * 8;
        character.hp = character.maxHp;
        character.attack = 10 + (level - 1) * 2 + definitions.reduce((sum, item) => sum + item.attack, 0);
        character.defense = 5 + (level - 1) + definitions.reduce((sum, item) => sum + item.defense, 0);
        character.lastAdventureAt = null;
        await character.save({ transaction });
        return character;
    });
}

async function resetProgress(userId) {
    validUserId(userId);
    return sequelize.transaction(async transaction => {
        await RPGCharacter.findOrCreate({
            where: { userId },
            defaults: { userId },
            transaction
        });
        await RPGCharacter.findByPk(userId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        await RPGInventory.findAll({
            where: { userId },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        await RPGQuest.findAll({
            where: { userId },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        await RPGInventory.destroy({ where: { userId }, transaction });
        await RPGQuest.destroy({ where: { userId }, transaction });
        await RPGCharacter.destroy({ where: { userId }, transaction });
        return true;
    });
}

async function freeSummon(userId, count) {
    validUserId(userId);
    return rpg.summonMany(userId, count, { free: true });
}

async function fightCustomEnemy(userId, enemy) {
    validUserId(userId);
    const { name, hp, attack, xp = 0, reward = 0 } = enemy;
    if (typeof name !== 'string' || !name.trim() || name.length > 60) {
        throw new Error('Enemy name must be 1–60 characters.');
    }
    for (const [label, value, max] of [['HP', hp, 1000000], ['Attack', attack, 10000], ['XP', xp, 1000000], ['reward', reward, 1000000000]]) {
        if (!Number.isInteger(value) || value < 0 || value > max || (label === 'HP' && value < 1)) {
            throw new Error(label + ' is outside the allowed range.');
        }
    }
    return rpg.adventure(userId, {
        ignoreCooldown: true,
        enemy: { name: name.trim(), hp, attack, xp, reward }
    });
}

module.exports = {
    MAX_TEST_WALLET: MAX_TEST_WALLET.toString(),
    setKredits,
    listItems,
    grantItem,
    setPity,
    setCharacter,
    resetProgress,
    freeSummon,
    fightCustomEnemy
};
