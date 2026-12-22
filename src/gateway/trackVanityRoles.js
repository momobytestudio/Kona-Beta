const { Events } = require('discord.js');
const axios = require('axios');
const config = require('../config');
const { getAll, run } = require('../data/pg');
const { addVanityUser, hasVanityRole } = require('../data/vanityRoles');

const profileCache = new Map();
const PROFILE_CACHE_TTL = 30_000;
const REQUEST_TIMEOUT = 8_000;
const recentChecks = new Map();
const EVENT_DEBOUNCE_MS = 2_000;

async function fetchPrimaryGuild(userId) {
    const cached = profileCache.get(userId);
    if (cached && Date.now() - cached.at < PROFILE_CACHE_TTL) return cached.value;

    const response = await axios.get(`https://discord.com/api/v10/users/${userId}/profile`, {
        headers: { Authorization: `Bot ${config.DISCORD_TOKEN}` },
        params: { with_mutual_guilds: false, with_mutual_friends: false },
        timeout: REQUEST_TIMEOUT,
        validateStatus: status => status >= 200 && status < 500,
    });

    if (response.status === 404) {
        profileCache.set(userId, { value: null, at: Date.now() });
        return null;
    }
    if (response.status !== 200) {
        throw new Error(`Discord profile API returned HTTP ${response.status}`);
    }

    const profile = response.data;
    const primaryGuild = profile?.clan || profile?.primary_guild || null;
    profileCache.set(userId, { value: primaryGuild, at: Date.now() });

    if (profileCache.size > 5000) {
        const now = Date.now();
        for (const [id, entry] of profileCache) {
            if (now - entry.at >= PROFILE_CACHE_TTL) profileCache.delete(id);
        }
    }

    return primaryGuild;
}

async function getGuildConfig(guildId) {
    const rows = await getAll(
        'SELECT * FROM vanity_role_config WHERE "guildId" = $1 LIMIT 1',
        [guildId]
    );
    return rows?.[0] || null;
}

async function reconcileMember(member) {
    if (!member || member.user?.bot || !member.guild) return;

    const roleConfig = await getGuildConfig(member.guild.id);
    if (!roleConfig) return;

    const role = member.guild.roles.cache.get(roleConfig.roleId);
    if (!role) return;

    const primaryGuild = await fetchPrimaryGuild(member.id);
    const hasGuildTag = Boolean(
        primaryGuild &&
        primaryGuild.identity_guild_id === member.guild.id &&
        primaryGuild.identity_enabled === true
    );
    const isTracked = Boolean(await hasVanityRole(member.guild.id, member.id));
    const currentlyHasRole = member.roles.cache.has(role.id);

    if (hasGuildTag) {
        // Track only roles Kona actually grants. A role that was already assigned
        // manually must remain untouched when the member later changes their tag.
        if (!currentlyHasRole) {
            await member.roles.add(role, 'Member enabled this server as their Discord Guild Tag');
            if (!isTracked) {
                try {
                    await addVanityUser(member.guild.id, member.id);
                } catch (error) {
                    await member.roles.remove(role, 'Rollback: Guild Tag tracking could not be saved').catch(() => {});
                    throw error;
                }
            }
        }
        return;
    }

    // Only remove roles Kona previously granted; manually assigned roles are left alone.
    if (isTracked) {
        if (currentlyHasRole) {
            await member.roles.remove(role, 'Member no longer uses this server as their Discord Guild Tag');
        }
        await run(
            'DELETE FROM vanity_role_users WHERE "guildId" = $1 AND "userId" = $2',
            [member.guild.id, member.id]
        );
    }
}

module.exports = {
    name: Events.GuildMemberUpdate,
    async execute(oldMember, newMember) {
        try {
            const key = `${newMember.guild.id}:${newMember.id}`;
            const lastCheck = recentChecks.get(key) || 0;
            if (Date.now() - lastCheck < EVENT_DEBOUNCE_MS) return;
            recentChecks.set(key, Date.now());
            profileCache.delete(newMember.id);
            await reconcileMember(newMember);
            if (recentChecks.size > 5000) {
                const cutoff = Date.now() - 60_000;
                for (const [entryKey, timestamp] of recentChecks) {
                    if (timestamp < cutoff) recentChecks.delete(entryKey);
                }
            }
        } catch (error) {
            console.error('[VANITY_ROLES] Failed to reconcile Guild Tag role:', error.message);
        }
    },
    // Exported for controlled reuse by tests or future maintenance tools.
    reconcileMember,
};
