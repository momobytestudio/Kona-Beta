const { Events, ActivityType } = require('discord.js');
const { getAll, run } = require('../data/pg');
const { addVanityUser, hasVanityRole } = require('../data/vanityRoles');

const configCache = new Map();
const CONFIG_CACHE_TTL = 15_000;
const recentChecks = new Map();
const EVENT_DEBOUNCE_MS = 1_500;

async function getGuildConfig(guildId) {
    const cached = configCache.get(guildId);
    if (cached && Date.now() - cached.at < CONFIG_CACHE_TTL) return cached.value;

    const rows = await getAll(
        'SELECT * FROM vanity_role_config WHERE "guildId" = $1 LIMIT 1',
        [guildId]
    );
    const value = rows?.[0] || null;
    configCache.set(guildId, { value, at: Date.now() });
    return value;
}

function getCustomStatusText(presence) {
    if (!Array.isArray(presence?.activities)) return '';

    return presence.activities
        .filter(activity => activity.type === ActivityType.Custom || activity.type === 4)
        .map(activity => activity.state || '')
        .join(' ')
        .normalize('NFKC')
        .toLowerCase();
}

function checkVanityStatus(statusText, vanityCode) {
    const code = String(vanityCode || '').trim().replace(/^https?:\/\//i, '').replace(/^discord\.gg\//i, '').replace(/^\.gg\//i, '').replace(/^\//, '').toLowerCase();
    if (!code || !statusText) return false;

    const escapedCode = code.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp('(?:discord\\.gg/|\\.gg/|/)' + escapedCode + '(?![a-z0-9_-])', 'i');
    return pattern.test(statusText);
}

async function reconcilePresence(presence) {
    if (!presence || presence.user?.bot) return;
    const guild = presence.guild;
    if (!guild) return;

    const config = await getGuildConfig(guild.id);
    if (!config) return;

    const member = presence.member || guild.members.cache.get(presence.userId || presence.user?.id);
    if (!member || member.user?.bot) return;

    const role = guild.roles.cache.get(config.roleId);
    if (!role) return;

    const statusText = getCustomStatusText(presence);
    const hasVanity = checkVanityStatus(statusText, config.vanityCode);
    const isTracked = Boolean(await hasVanityRole(guild.id, member.id));
    const currentlyHasRole = member.roles.cache.has(role.id);

    if (hasVanity) {
        // If a tracked role was removed manually, restore it while the status still qualifies.
        // If an untracked role already exists, it was assigned manually and stays untracked.
        if (!currentlyHasRole) {
            await member.roles.add(role, 'Configured vanity invite code detected in custom profile status');
            if (!isTracked) {
                try {
                    await addVanityUser(guild.id, member.id);
                } catch (error) {
                    await member.roles.remove(role, 'Rollback: vanity role tracking could not be saved').catch(() => {});
                    throw error;
                }
            }
        }
        return;
    }

    if (isTracked) {
        if (currentlyHasRole) {
            await member.roles.remove(role, 'Configured vanity invite code removed from custom profile status');
        }
        await run(
            'DELETE FROM vanity_role_users WHERE "guildId" = $1 AND "userId" = $2',
            [guild.id, member.id]
        );
    }
}

module.exports = {
    name: Events.PresenceUpdate,
    async execute(oldPresence, newPresence) {
        try {
            if (!newPresence || newPresence.user?.bot) return;
            const guildId = newPresence.guild?.id;
            const userId = newPresence.userId || newPresence.user?.id;
            if (!guildId || !userId) return;

            const key = `${guildId}:${userId}`;
            const lastCheck = recentChecks.get(key) || 0;
            if (Date.now() - lastCheck < EVENT_DEBOUNCE_MS) return;
            recentChecks.set(key, Date.now());

            await reconcilePresence(newPresence);

            if (recentChecks.size > 5000) {
                const cutoff = Date.now() - 60_000;
                for (const [entryKey, timestamp] of recentChecks) {
                    if (timestamp < cutoff) recentChecks.delete(entryKey);
                }
            }
        } catch (error) {
            console.error('[VANITY_ROLES] Failed to reconcile custom status role:', error.message);
        }
    },
    getCustomStatusText,
    checkVanityStatus,
    reconcilePresence,
    clearConfigCache(guildId) {
        if (guildId) configCache.delete(guildId);
        else configCache.clear();
    }
};
