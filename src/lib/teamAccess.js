const { TeamMember } = require('../data/models');

const CACHE_TTL = 15000;
const roleCache = new Map();

async function getTeamRole(userId) {
    if (!userId) return null;
    const cached = roleCache.get(userId);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) return cached.role;

    const member = await TeamMember.findOne({
        where: { userId },
        attributes: ['role'],
        raw: true
    });
    const role = member?.role || null;
    roleCache.set(userId, { role, timestamp: Date.now() });
    return role;
}

function invalidateTeamRoleCache(userId) {
    if (userId) roleCache.delete(userId);
    else roleCache.clear();
}

function isDeveloperRole(role) {
    return role === 'developer' || role === 'co-developer';
}

function canUseTestTools(role) {
    return isDeveloperRole(role) || role === 'tester';
}

module.exports = {
    getTeamRole,
    invalidateTeamRoleCache,
    isDeveloperRole,
    canUseTestTools
};
