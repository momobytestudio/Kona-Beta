'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');

test('error log sanitizer redacts adjacent token, password, and bearer credentials', () => {
    const target = path.resolve(__dirname, '../src/lib/errorLogStore.js');
    const originalLoad = Module._load;
    const models = { dbReady: Promise.resolve(), ErrorLog: { create: async () => {}, count: async () => 0 } };
    delete require.cache[target];
    Module._load = function (request, parent, isMain) {
        if (parent?.filename === target && request === '../data/models') return models;
        return originalLoad.call(this, request, parent, isMain);
    };
    let store;
    try { store = require(target); }
    finally { Module._load = originalLoad; delete require.cache[target]; }

    const result = store.sanitize('token=token-value password:password-value Authorization: Bearer bearer-value');
    for (const secret of ['token-value', 'password-value', 'bearer-value']) {
        assert.equal(result.includes(secret), false, `secret was not redacted: ${secret}`);
    }
});
