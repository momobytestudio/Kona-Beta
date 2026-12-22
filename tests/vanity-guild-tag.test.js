'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');

function loadTracker(state) {
    const target = path.resolve(__dirname, '../src/gateway/trackVanityRoles.js');
    delete require.cache[target];
    const originalLoad = Module._load;
    Module._load = function (request, parent, isMain) {
        if (parent?.filename === target && request === 'discord.js') {
            return { Events: { GuildMemberUpdate: 'guildMemberUpdate' } };
        }
        if (parent?.filename === target && request === 'axios') {
            return { get: async () => {
                state.profileRequests++;
                return { status: state.profileStatus ?? 200, data: state.profileData };
            } };
        }
        if (parent?.filename === target && request === '../config') {
            return { DISCORD_TOKEN: 'test-token' };
        }
        if (parent?.filename === target && request === '../data/pg') {
            return {
                getAll: async () => {
                    state.configReads++;
                    return state.config ? [state.config] : [];
                },
                run: async () => { state.tracked.delete(state.userId); }
            };
        }
        if (parent?.filename === target && request === '../data/vanityRoles') {
            return {
                addVanityUser: async (guildId, userId) => { state.tracked.add(userId); },
                hasVanityRole: async (guildId, userId) => state.tracked.has(userId)
            };
        }
        return originalLoad.call(this, request, parent, isMain);
    };
    try {
        return require(target);
    } finally {
        Module._load = originalLoad;
    }
}

function makeMember(state) {
    const roles = new Set(state.initialRoles || []);
    const role = { id: 'role-1' };
    const guild = {
        id: 'guild-1',
        roles: { cache: { get: id => id === role.id ? role : null } }
    };
    return {
        id: state.userId,
        user: { bot: false },
        guild,
        roles: {
            cache: { has: id => roles.has(id) },
            add: async addedRole => { roles.add(addedRole.id); },
            remove: async removedRole => { roles.delete(removedRole.id); }
        },
        currentRoles: roles
    };
}

test('Guild Tag member updates grant and track the configured role', async () => {
    const state = {
        userId: 'user-1',
        config: { roleId: 'role-1' },
        profileData: { primary_guild: { identity_guild_id: 'guild-1', identity_enabled: true, tag: 'KONA' } },
        profileRequests: 0,
        configReads: 0,
        tracked: new Set()
    };
    const tracker = loadTracker(state);
    const member = makeMember(state);
    await tracker.execute(null, member);
    assert.equal(member.currentRoles.has('role-1'), true);
    assert.equal(state.tracked.has('user-1'), true);
    assert.equal(state.profileRequests, 1);
});

test('disabling the Guild Tag removes only a role previously tracked by Kona', async () => {
    const state = {
        userId: 'user-2',
        config: { roleId: 'role-1' },
        profileData: { primary_guild: { identity_guild_id: 'guild-1', identity_enabled: false, tag: 'KONA' } },
        profileRequests: 0,
        configReads: 0,
        tracked: new Set(['user-2']),
        initialRoles: ['role-1']
    };
    const tracker = loadTracker(state);
    const member = makeMember(state);
    await tracker.execute(null, member);
    assert.equal(member.currentRoles.has('role-1'), false);
    assert.equal(state.tracked.has('user-2'), false);
});

test('manually assigned reward roles are not tracked or removed', async () => {
    const state = {
        userId: 'user-manual',
        config: { roleId: 'role-1' },
        profileData: { primary_guild: { identity_guild_id: 'guild-1', identity_enabled: false, tag: 'OTHER' } },
        profileRequests: 0,
        configReads: 0,
        tracked: new Set(),
        initialRoles: ['role-1']
    };
    const tracker = loadTracker(state);
    const member = makeMember(state);
    await tracker.execute(null, member);
    assert.equal(member.currentRoles.has('role-1'), true);
    assert.equal(state.tracked.has('user-manual'), false);
});

test('unconfigured guilds do not call the Discord profile endpoint', async () => {
    const state = {
        userId: 'user-3',
        config: null,
        profileData: null,
        profileRequests: 0,
        configReads: 0,
        tracked: new Set()
    };
    const tracker = loadTracker(state);
    await tracker.execute(null, makeMember(state));
    assert.equal(state.profileRequests, 0);
});
