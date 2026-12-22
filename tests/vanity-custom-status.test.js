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
            return { Events: { PresenceUpdate: 'presenceUpdate' }, ActivityType: { Custom: 4 } };
        }
        if (parent?.filename === target && request === '../data/pg') {
            return {
                getAll: async () => state.config ? [state.config] : [],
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

function makePresence(state) {
    const roles = new Set(state.initialRoles || []);
    const role = { id: 'role-1' };
    const guild = {
        id: 'guild-1',
        roles: { cache: { get: id => id === role.id ? role : null } },
        members: { cache: new Map() }
    };
    const member = {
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
    guild.members.cache.set(member.id, member);
    return {
        user: member.user,
        userId: member.id,
        guild,
        member,
        activities: state.status ? [{ type: 4, state: state.status, name: 'Custom Status' }] : []
    };
}

test('custom profile status containing the configured vanity invite grants and tracks the role', async () => {
    const state = {
        userId: 'user-1',
        config: { roleId: 'role-1', vanityCode: 'kona' },
        status: 'Join us: discord.gg/kona',
        tracked: new Set()
    };
    const tracker = loadTracker(state);
    const presence = makePresence(state);
    await tracker.reconcilePresence(presence);
    assert.equal(presence.member.currentRoles.has('role-1'), true);
    assert.equal(state.tracked.has('user-1'), true);
});

test('removing the vanity invite from custom status removes only a role previously granted by Kona', async () => {
    const state = {
        userId: 'user-2',
        config: { roleId: 'role-1', vanityCode: 'kona' },
        status: 'Just chilling',
        tracked: new Set(['user-2']),
        initialRoles: ['role-1']
    };
    const tracker = loadTracker(state);
    const presence = makePresence(state);
    await tracker.reconcilePresence(presence);
    assert.equal(presence.member.currentRoles.has('role-1'), false);
    assert.equal(state.tracked.has('user-2'), false);
});

test('manually assigned roles are not tracked or removed when status does not contain the vanity code', async () => {
    const state = {
        userId: 'user-manual',
        config: { roleId: 'role-1', vanityCode: 'kona' },
        status: 'Hello there',
        tracked: new Set(),
        initialRoles: ['role-1']
    };
    const tracker = loadTracker(state);
    const presence = makePresence(state);
    await tracker.reconcilePresence(presence);
    assert.equal(presence.member.currentRoles.has('role-1'), true);
    assert.equal(state.tracked.has('user-manual'), false);
});

test('non-custom activity names do not count as vanity status', () => {
    const tracker = loadTracker({ config: null, tracked: new Set() });
    assert.equal(tracker.getCustomStatusText({
        activities: [{ type: 0, name: 'discord.gg/kona', state: 'Playing' }]
    }), '');
});

test('vanity status matching supports discord.gg, short invite, and slash forms', () => {
    const tracker = loadTracker({ config: null, tracked: new Set() });
    assert.equal(tracker.checkVanityStatus('join discord.gg/kona', 'kona'), true);
    assert.equal(tracker.checkVanityStatus('join .gg/kona', 'kona'), true);
    assert.equal(tracker.checkVanityStatus('use /kona today', 'kona'), true);
    assert.equal(tracker.checkVanityStatus('join discord.gg/konas', 'kona'), false);
});

test('PresenceUpdate event reconciles a custom profile status change', async () => {
    const state = {
        userId: 'user-event',
        config: { roleId: 'role-1', vanityCode: 'kona' },
        status: 'discord.gg/kona',
        tracked: new Set()
    };
    const tracker = loadTracker(state);
    assert.equal(tracker.name, 'presenceUpdate');
    const oldPresence = makePresence({ ...state, status: 'just chilling' });
    const newPresence = makePresence(state);
    await tracker.execute(oldPresence, newPresence);
    assert.equal(newPresence.member.currentRoles.has('role-1'), true);
    assert.equal(state.tracked.has('user-event'), true);
});

test('unconfigured guilds are ignored', async () => {
    const state = { userId: 'user-3', config: null, status: 'discord.gg/kona', tracked: new Set() };
    const tracker = loadTracker(state);
    const presence = makePresence(state);
    await tracker.reconcilePresence(presence);
    assert.equal(presence.member.currentRoles.has('role-1'), false);
});

test('PresenceUpdate removes a tracked role when the custom status is cleared', async () => {
    const state = {
        userId: 'user-cleared',
        config: { roleId: 'role-1', vanityCode: 'kona' },
        status: '',
        tracked: new Set(['user-cleared']),
        initialRoles: ['role-1']
    };
    const tracker = loadTracker(state);
    const oldPresence = makePresence({ ...state, status: 'discord.gg/kona' });
    const newPresence = makePresence(state);
    await tracker.execute(oldPresence, newPresence);
    assert.equal(newPresence.member.currentRoles.has('role-1'), false);
    assert.equal(state.tracked.has('user-cleared'), false);
});
