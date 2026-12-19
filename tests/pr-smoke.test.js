'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const Module = require('node:module');

function loadWithDependencyStub(relativePath, dependencyRequest, dependencyStub) {
    const target = path.resolve(__dirname, '..', relativePath);
    delete require.cache[target];
    const originalLoad = Module._load;
    Module._load = function (request, parent, isMain) {
        if (parent?.filename === target && request === dependencyRequest) return dependencyStub;
        return originalLoad.call(this, request, parent, isMain);
    };
    try {
        return require(target);
    } finally {
        Module._load = originalLoad;
        delete require.cache[target];
    }
}

test('localization exposes exactly ten supported languages', () => {
    const localization = loadWithDependencyStub('src/lib/localization.js', '../data/models', {
        GuildLanguage: { findOne: async () => null }
    });
    assert.equal(Object.keys(localization.LANGUAGES).length, 10);
    assert.equal(localization.LANGUAGES.en, 'English');
    assert.equal(localization.LANGUAGES.fil, 'Filipino');
    assert.equal(localization.LANGUAGES.ja, 'Japanese');
    assert.equal(localization.LANGUAGES.id, 'Indonesian');
});

test('localization interpolates translated strings and falls back to English', () => {
    const localization = loadWithDependencyStub('src/lib/localization.js', '../data/models', {
        GuildLanguage: { findOne: async () => null }
    });
    assert.equal(localization.translate('fil', 'languageCurrent', { language: 'Filipino' }),
        'Kasalukuyang ginagamit ng server na ito ang **Filipino**.');
    assert.equal(localization.translate('unknown', 'commandError'),
        'Something went wrong while running this command.');
});

test('guild language cache avoids repeated database reads and can be invalidated', async () => {
    let reads = 0;
    const localization = loadWithDependencyStub('src/lib/localization.js', '../data/models', {
        GuildLanguage: { findOne: async () => { reads++; return { language: 'ja' }; } }
    });
    assert.equal(await localization.getGuildLanguage('guild-1'), 'ja');
    assert.equal(await localization.getGuildLanguage('guild-1'), 'ja');
    assert.equal(reads, 1);
    localization.clearGuildLanguageCache('guild-1');
    assert.equal(await localization.getGuildLanguage('guild-1'), 'ja');
    assert.equal(reads, 2);
});

test('error log sanitizer redacts credential-like values and database URLs', () => {
    const store = loadWithDependencyStub('src/lib/errorLogStore.js', '../data/models', {
        dbReady: Promise.resolve(),
        ErrorLog: { create: async () => {}, count: async () => 0 }
    });
    const sanitized = store.sanitize('token=super-secret password: hunter2 postgres://user:pass@db.example/app');
    assert.equal(sanitized.includes('super-secret'), false);
    assert.equal(sanitized.includes('hunter2'), false);
    assert.equal(sanitized.includes('user:pass@db.example'), false);
});

test('error log store persists sanitized metadata using the existing model', async () => {
    const rows = [];
    const model = {
        create: async row => { rows.push(row); },
        count: async () => rows.length,
        findAll: async () => [],
        destroy: async () => 0
    };
    const store = loadWithDependencyStub('src/lib/errorLogStore.js', '../data/models', {
        dbReady: Promise.resolve(),
        ErrorLog: model
    });
    await store.record(new Error('token=hidden-value'), 'Prefix command', { guildId: 'guild-123', commandName: 'help' });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].guildId, 'guild-123');
    assert.equal(rows[0].commandName, 'help');
    assert.equal(rows[0].message.includes('hidden-value'), false);
});
