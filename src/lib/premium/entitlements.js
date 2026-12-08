const { PremiumAccount, PremiumSource, PremiumHistory, sequelize, dbReady } = require('../../data/models');

const TIER_LEVELS = Object.freeze({
    supporter: 1,
    super_supporter: 2,
    elite_supporter: 3,
    premium: 4,
    premium_plus: 5
});

const TIER_LABELS = Object.freeze({
    supporter: 'Supporter',
    super_supporter: 'Super Supporter',
    elite_supporter: 'Elite Supporter',
    premium: 'Premium',
    premium_plus: 'Premium Plus'
});

function isSourceCurrentlyValid(source, now = new Date()) {
    if (source.status === 'active') {
        return !source.expiresAt || new Date(source.expiresAt) > now;
    }
    return source.status === 'grace' && source.graceUntil && new Date(source.graceUntil) > now;
}

async function getUserSources(userId) {
    await dbReady;
    return PremiumSource.findAll({ where: { userId }, order: [['createdAt', 'ASC']] });
}

async function getAccount(userId) {
    await dbReady;
    return PremiumAccount.findByPk(userId);
}

async function getGuildEntitlement(guildId, now = new Date()) {
    if (!guildId) {
        return { supporterTier: null, supporterLevel: 0, paidTier: null, paidLevel: 0, owners: [], sources: [] };
    }
    await dbReady;

    const accounts = await PremiumAccount.findAll({ where: { selectedGuildId: guildId } });
    if (!accounts.length) {
        return { supporterTier: null, supporterLevel: 0, paidTier: null, paidLevel: 0, owners: [], sources: [] };
    }

    const userIds = accounts.map(account => account.userId);
    const sources = await PremiumSource.findAll({ where: { userId: userIds } });
    const validSources = sources.filter(source => isSourceCurrentlyValid(source, now));

    const supporterLevels = { supporter: 1, super_supporter: 2, elite_supporter: 3 };
    const paidLevels = { premium: 1, premium_plus: 2 };
    const supporter = validSources
        .filter(source => source.sourceType === 'boost' || (source.sourceType === 'manual' && supporterLevels[source.tier]))
        .reduce((best, source) => {
            const level = supporterLevels[source.tier] || 0;
            return level > best.level ? { tier: source.tier, level } : best;
        }, { tier: null, level: 0 });
    const paid = validSources
        .filter(source => source.sourceType === 'subscription' || (source.sourceType === 'manual' && paidLevels[source.tier]))
        .reduce((best, source) => {
            const level = paidLevels[source.tier] || 0;
            return level > best.level ? { tier: source.tier, level } : best;
        }, { tier: null, level: 0 });

    return {
        supporterTier: supporter.tier,
        supporterLevel: supporter.level,
        paidTier: paid.tier,
        paidLevel: paid.level,
        owners: [...new Set(validSources.map(source => source.userId))],
        sources: validSources
    };
}


const EMBED_TEMPLATE_LIMITS = Object.freeze({
    free: 3,
    supporter: 10,
    super_supporter: 20,
    elite_supporter: 35,
    premium: 50,
    premium_plus: 100
});

async function getGuildPremiumLimits(guildId) {
    const entitlement = await getGuildEntitlement(guildId);
    const supporterLimit = entitlement.supporterTier ? EMBED_TEMPLATE_LIMITS[entitlement.supporterTier] || 3 : 3;
    const paidLimit = entitlement.paidTier ? EMBED_TEMPLATE_LIMITS[entitlement.paidTier] || 3 : 3;
    const tier = paidLimit >= supporterLimit ? entitlement.paidTier : entitlement.supporterTier;
    return {
        tier: tier || 'free',
        savedEmbedTemplates: Math.max(supporterLimit, paidLimit),
        entitlement
    };
}

async function selectServer(userId, guildId) {
    if (!userId || !guildId) throw new Error('A user and server are required.');
    await dbReady;

    return sequelize.transaction(async transaction => {
        const [account] = await PremiumAccount.findOrCreate({
            where: { userId },
            defaults: { userId, selectedGuildId: null },
            transaction
        });
        const previousGuildId = account.selectedGuildId || null;
        await account.update({ selectedGuildId: guildId, selectedAt: new Date() }, { transaction });
        await PremiumHistory.create({
            userId,
            guildId,
            action: 'server_selected',
            details: { previousGuildId }
        }, { transaction });
        return { account, previousGuildId };
    });
}

async function clearSelectedServer(userId, reason = 'selection_cleared') {
    await dbReady;
    return sequelize.transaction(async transaction => {
        const account = await PremiumAccount.findByPk(userId, { transaction });
        if (!account || !account.selectedGuildId) return null;
        const previousGuildId = account.selectedGuildId;
        await account.update({ selectedGuildId: null, selectedAt: null }, { transaction });
        await PremiumHistory.create({
            userId,
            guildId: previousGuildId,
            action: reason,
            details: {}
        }, { transaction });
        return previousGuildId;
    });
}

async function recordSourceChange({ sourceId, userId, sourceType, tier, status = 'active', startsAt = new Date(), expiresAt = null, graceUntil = null, metadata = {}, action = 'source_updated' }) {
    if (!sourceId || !userId || !sourceType || !tier) throw new Error('Premium source details are incomplete.');
    if (!['boost', 'subscription', 'manual'].includes(sourceType)) throw new Error('Invalid Premium source type.');
    if (!Object.prototype.hasOwnProperty.call(TIER_LEVELS, tier)) throw new Error('Invalid Premium tier.');
    if (sourceType === 'boost' && !['supporter', 'super_supporter', 'elite_supporter'].includes(tier)) {
        throw new Error('Boost rewards can only grant supporter tiers.');
    }
    if (sourceType === 'subscription' && !['premium', 'premium_plus'].includes(tier)) {
        throw new Error('Subscriptions can only grant paid Premium tiers.');
    }
    if (!['active', 'grace', 'revoked', 'expired'].includes(status)) throw new Error('Invalid Premium source status.');

    await dbReady;
    return sequelize.transaction(async transaction => {
        const [source, created] = await PremiumSource.findOrCreate({
            where: { sourceId },
            defaults: { sourceId, userId, sourceType, tier, status, startsAt, expiresAt, graceUntil, metadata },
            transaction
        });
        if (!created) {
            if (source.userId !== userId || source.sourceType !== sourceType) {
                throw new Error('Premium source identifier is already assigned to another account.');
            }
            await source.update({ tier, status, startsAt, expiresAt, graceUntil, metadata }, { transaction });
        }
        await PremiumHistory.create({
            userId,
            sourceId,
            action,
            details: { sourceType, tier, status, expiresAt, graceUntil }
        }, { transaction });
        return source;
    });
}

async function setSourceStatus(sourceId, status, { graceUntil = null, action = 'source_status_changed' } = {}) {
    if (!['active', 'grace', 'revoked', 'expired'].includes(status)) throw new Error('Invalid Premium source status.');
    await dbReady;
    return sequelize.transaction(async transaction => {
        const source = await PremiumSource.findOne({ where: { sourceId }, transaction });
        if (!source) return null;
        await source.update({ status, graceUntil }, { transaction });
        await PremiumHistory.create({
            userId: source.userId,
            sourceId,
            action,
            details: { status, graceUntil }
        }, { transaction });
        return source;
    });
}

module.exports = {
    TIER_LEVELS,
    TIER_LABELS,
    isSourceCurrentlyValid,
    getAccount,
    getUserSources,
    getGuildEntitlement,
    getGuildPremiumLimits,
    selectServer,
    clearSelectedServer,
    recordSourceChange,
    setSourceStatus
};
