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

test('longer help and Guild Tag phrases win over shorter word translations', () => {
    const localization = loadWithDependencyStub('src/lib/localization.js', '../data/models', {
        GuildLanguage: { findOne: async () => null }
    });
    assert.equal(localization.translateText('ja', 'Guild Tag Role Setup'), 'Guild Tag ロール設定');
    assert.equal(localization.translateText('fil', 'Guild Tag Role Setup'), 'Pag-setup ng Guild Tag Role');
});

test('shared payload localization translates exact and interpolated command strings', () => {
    const localization = loadWithDependencyStub('src/lib/localization.js', '../data/models', {
        GuildLanguage: { findOne: async () => null }
    });
    assert.equal(
        localization.translateText('fil', 'This command is restricted to Kona developers.'),
        'Ang command na ito ay para lamang sa mga developer ng Kona.'
    );
    assert.equal(
        localization.translateText('fil', 'The command **vanity** is currently locked by the owner.'),
        'Naka-lock ng owner ang command na **vanity**.'
    );
});

test('slash command and option descriptions receive Discord locale maps', () => {
    const localization = loadWithDependencyStub('src/lib/localization.js', '../data/models', {
        GuildLanguage: { findOne: async () => null }
    });
    const option = {
        description: 'The user to get information about',
        options: [],
        setDescriptionLocalizations(value) { this.localizations = value; }
    };
    const command = {
        description: 'Shows detailed information about a user',
        options: [option],
        setDescriptionLocalizations(value) { this.localizations = value; }
    };
    localization.applyCommandLocalizations(command);
    assert.equal(command.localizations['ja'], 'ユーザーの詳細情報を表示します');
    assert.equal(option.localizations['es-ES'], 'El usuario del que quieres obtener información');
});

test('ping and bot information metric labels are localized', () => {
    const localization = loadWithDependencyStub('src/lib/localization.js', '../data/models', {
        GuildLanguage: { findOne: async () => null }
    });
    assert.equal(localization.translateText('ja', 'Database Performance'), 'データベース性能');
    assert.equal(localization.translateText('fil', 'Bot Overview'), 'Pangkalahatang-ideya ng Bot');
    assert.equal(localization.translateText('fr', 'Pinging...'), 'Ping en cours...');
});

test('user and server information labels use the selected language', () => {
    const localization = loadWithDependencyStub('src/lib/localization.js', '../data/models', {
        GuildLanguage: { findOne: async () => null }
    });
    assert.equal(localization.translateText('ja', 'Basic Information'), '基本情報');
    assert.equal(localization.translateText('es', 'Server Roles'), 'Roles del servidor');
    assert.equal(localization.translateText('fil', "doesn't have a banner set."), 'walang nakatakdang banner.');
});

test('common command status phrases are translated in all ten languages', () => {
    const localization = loadWithDependencyStub('src/lib/localization.js', '../data/models', {
        GuildLanguage: { findOne: async () => null }
    });
    for (const language of Object.keys(localization.LANGUAGES)) {
        const translated = localization.translateText(language, 'Permission Denied');
        if (language === 'en') assert.equal(translated, 'Permission Denied');
        else assert.notEqual(translated, 'Permission Denied', language + ' should translate shared command status text');
    }
});

test('help module titles translate for all ten configured languages', () => {
    const localization = loadWithDependencyStub('src/lib/localization.js', '../data/models', {
        GuildLanguage: { findOne: async () => null }
    });
    for (const language of Object.keys(localization.LANGUAGES)) {
        const title = localization.translateText(language, 'General Commands');
        if (language === 'en') assert.equal(title, 'General Commands');
        else assert.notEqual(title, 'General Commands', language + ' should translate help module titles');
    }
});

test('shared payload localization traverses Components V2 builder JSON', () => {
    const localization = loadWithDependencyStub('src/lib/localization.js', '../data/models', {
        GuildLanguage: { findOne: async () => null }
    });
    class TextDisplayBuilder {
        toJSON() { return { type: 10, content: 'This user is on the ignored list.' }; }
    }
    const payload = localization.localizePayload({ components: [new TextDisplayBuilder()] }, 'fil');
    assert.equal(payload.components[0].content, 'Nasa ignore list ang user na ito.');
});

test('localized response wrapper restores the original reply method', async () => {
    const localization = loadWithDependencyStub('src/lib/localization.js', '../data/models', {
        GuildLanguage: { findOne: async () => null }
    });
    const target = { reply(payload) { this.lastPayload = payload; return payload; } };
    const original = target.reply;
    const restore = localization.wrapLocalizedResponses(target, 'fil', ['reply']);
    target.reply({ content: 'This command is restricted to Kona developers.' });
    assert.equal(target.lastPayload.content, 'Ang command na ito ay para lamang sa mga developer ng Kona.');
    restore();
    assert.equal(target.reply, original);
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
