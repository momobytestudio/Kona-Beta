'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');

function loadWithModelStub(modelStub) {
    const target = path.resolve(__dirname, '..', 'src/lib/teamAccess.js');
    delete require.cache[target];
    const originalLoad = Module._load;
    Module._load = function (request, parent, isMain) {
        if (parent?.filename === target && request === '../data/models') return modelStub;
        return originalLoad.call(this, request, parent, isMain);
    };
    try {
        return require(target);
    } finally {
        Module._load = originalLoad;
        delete require.cache[target];
    }
}

test('team access distinguishes developers, co-developers, and testers', () => {
    const access = loadWithModelStub({ TeamMember: { findOne: async () => null } });
    assert.equal(access.isDeveloperRole('developer'), true);
    assert.equal(access.isDeveloperRole('co-developer'), true);
    assert.equal(access.isDeveloperRole('tester'), false);
    assert.equal(access.canUseTestTools('tester'), true);
    assert.equal(access.canUseTestTools('developer'), true);
    assert.equal(access.canUseTestTools(null), false);
});

test('team role cache can be invalidated after a database role change', async () => {
    let role = 'tester';
    let reads = 0;
    const access = loadWithModelStub({
        TeamMember: {
            findOne: async () => {
                reads++;
                return role ? { role } : null;
            }
        }
    });
    assert.equal(await access.getTeamRole('user-1'), 'tester');
    role = 'developer';
    assert.equal(await access.getTeamRole('user-1'), 'tester');
    access.invalidateTeamRoleCache('user-1');
    assert.equal(await access.getTeamRole('user-1'), 'developer');
    assert.equal(reads, 2);
});
