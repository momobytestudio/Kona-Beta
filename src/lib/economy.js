const { Transaction } = require('sequelize');
const { EconomyAccount, EconomyLedger, EconomyCooldown } = require('../data/models');

const ZERO = 0n;

function asBigInt(value) {
    try { return BigInt(value ?? 0); } catch { throw new Error('Invalid stored Kredits balance.'); }
}

function formatKredits(value) {
    return 'K' + asBigInt(value).toLocaleString('en-US');
}

async function lockAccount(userId, transaction) {
    await EconomyAccount.findOrCreate({
        where: { userId },
        defaults: { userId, wallet: '0', bank: '0' },
        transaction
    });
    const account = await EconomyAccount.findByPk(userId, {
        transaction,
        lock: transaction.LOCK.UPDATE
    });
    if (!account) throw new Error('Could not load economy account.');
    return account;
}

async function getAccount(userId) {
    const [account] = await EconomyAccount.findOrCreate({
        where: { userId },
        defaults: { userId, wallet: '0', bank: '0' }
    });
    return account;
}

async function moveFunds({ userId, amount, from, to, type, reason, referenceId = null }) {
    const value = asBigInt(amount);
    if (value <= ZERO) throw new Error('Amount must be greater than zero.');
    if (!['wallet', 'bank'].includes(from) || !['wallet', 'bank'].includes(to) || from === to) {
        throw new Error('Invalid account transfer.');
    }

    return EconomyAccount.sequelize.transaction({
        isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED
    }, async transaction => {
        const account = await lockAccount(userId, transaction);
        const source = asBigInt(account[from]);
        const destination = asBigInt(account[to]);
        if (source < value) throw new Error('You do not have enough Kredits.');

        const nextSource = source - value;
        const nextDestination = destination + value;
        account[from] = nextSource.toString();
        account[to] = nextDestination.toString();
        await account.save({ transaction });

        await EconomyLedger.bulkCreate([
            {
                userId, amount: (-value).toString(), balanceType: from,
                balanceAfter: nextSource.toString(), type, reason, referenceId
            },
            {
                userId, amount: value.toString(), balanceType: to,
                balanceAfter: nextDestination.toString(), type, reason, referenceId
            }
        ], { transaction });

        return account;
    });
}

async function transferKredits({ senderId, recipientId, amount }) {
    if (!/^\d{17,20}$/.test(String(senderId)) || !/^\d{17,20}$/.test(String(recipientId))) {
        throw new Error('Invalid Discord user.');
    }
    if (senderId === recipientId) throw new Error('You cannot send Kredits to yourself.');
    const value = asBigInt(amount);
    if (value <= ZERO) throw new Error('Amount must be greater than zero.');

    return EconomyAccount.sequelize.transaction(async transaction => {
        const ids = [senderId, recipientId].sort();
        const accounts = new Map();
        for (const id of ids) accounts.set(id, await lockAccount(id, transaction));

        const sender = accounts.get(senderId);
        const recipient = accounts.get(recipientId);
        const wallet = asBigInt(sender.wallet);
        if (wallet < value) throw new Error('You do not have enough wallet Kredits.');

        const senderAfter = wallet - value;
        const recipientAfter = asBigInt(recipient.wallet) + value;
        sender.wallet = senderAfter.toString();
        recipient.wallet = recipientAfter.toString();
        await sender.save({ transaction });
        await recipient.save({ transaction });

        const transferId = require('crypto').randomUUID();
        await EconomyLedger.bulkCreate([
            {
                userId: senderId, amount: (-value).toString(), balanceType: 'wallet',
                balanceAfter: senderAfter.toString(), type: 'transfer_out',
                reason: 'Kredits transfer', referenceId: transferId
            },
            {
                userId: recipientId, amount: value.toString(), balanceType: 'wallet',
                balanceAfter: recipientAfter.toString(), type: 'transfer_in',
                reason: 'Kredits transfer', referenceId: transferId
            }
        ], { transaction });

        return { transferId, sender, recipient };
    });
}


async function claimReward({ userId, action }) {
    const rewards = {
        daily: { amount: 500n, cooldownMs: 24 * 60 * 60 * 1000, reason: 'Daily reward' },
        weekly: { amount: 2500n, cooldownMs: 7 * 24 * 60 * 60 * 1000, reason: 'Weekly reward' },
        work: { amount: BigInt(100 + require('crypto').randomInt(0, 101)), cooldownMs: 4 * 60 * 60 * 1000, reason: 'Work earnings' }
    };
    const reward = rewards[action];
    if (!reward) throw new Error('Unknown reward action.');

    return EconomyAccount.sequelize.transaction(async transaction => {
        const account = await lockAccount(userId, transaction);
        const [cooldown] = await EconomyCooldown.findOrCreate({
            where: { userId, action },
            defaults: { userId, action, nextAvailableAt: new Date(0) },
            transaction
        });
        const lockedCooldown = await EconomyCooldown.findOne({
            where: { userId, action },
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        const now = Date.now();
        const nextAt = new Date(lockedCooldown.nextAvailableAt).getTime();
        if (nextAt > now) {
            const remainingMs = nextAt - now;
            throw new Error('Cooldown active. Try again <t:' + Math.ceil(nextAt / 1000) + ':R>.');
        }

        let streak = Number(account.dailyStreak || 0);
        if (action === 'daily') {
            const previousDaily = account.lastDailyAt ? new Date(account.lastDailyAt).getTime() : 0;
            streak = previousDaily && now - previousDaily <= 48 * 60 * 60 * 1000 ? streak + 1 : 1;
            account.dailyStreak = streak;
            account.lastDailyAt = new Date(now);
        }

        const nextBalance = asBigInt(account.wallet) + reward.amount;
        account.wallet = nextBalance.toString();
        await account.save({ transaction });
        lockedCooldown.nextAvailableAt = new Date(now + reward.cooldownMs);
        await lockedCooldown.save({ transaction });
        await EconomyLedger.create({
            userId,
            amount: reward.amount.toString(),
            balanceType: 'wallet',
            balanceAfter: nextBalance.toString(),
            type: action + '_reward',
            reason: reward.reason
        }, { transaction });

        return { amount: reward.amount.toString(), walletAfter: nextBalance.toString(), streak };
    });
}


async function adjustWallet({ userId, amount, direction, reason, actorId }) {
    const value = asBigInt(amount);
    if (value <= ZERO) throw new Error('Amount must be greater than zero.');
    if (!['add', 'remove'].includes(direction)) throw new Error('Invalid adjustment.');
    if (!reason || String(reason).trim().length < 3 || String(reason).length > 255) {
        throw new Error('A reason between 3 and 255 characters is required.');
    }

    return EconomyAccount.sequelize.transaction(async transaction => {
        const account = await lockAccount(userId, transaction);
        const current = asBigInt(account.wallet);
        if (direction === 'remove' && current < value) throw new Error('The user does not have enough wallet Kredits to remove.');
        const next = direction === 'add' ? current + value : current - value;
        account.wallet = next.toString();
        await account.save({ transaction });
        await EconomyLedger.create({
            userId,
            amount: (direction === 'add' ? value : -value).toString(),
            balanceType: 'wallet',
            balanceAfter: next.toString(),
            type: 'owner_' + direction,
            reason: String(reason).trim(),
            actorId
        }, { transaction });
        return { balanceAfter: next.toString() };
    });
}

async function getHistory(userId, limit = 10) {
    return EconomyLedger.findAll({
        where: { userId },
        order: [['createdAt', 'DESC']],
        limit: Math.min(Math.max(Number(limit) || 10, 1), 25)
    });
}

module.exports = { getAccount, moveFunds, transferKredits, claimReward, adjustWallet, getHistory, formatKredits };
