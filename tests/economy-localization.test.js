const test = require('node:test');
const assert = require('node:assert/strict');
const { STRINGS, translateCommand } = require('../src/lib/economyLocalization');

const REQUIRED_KEYS = [
    'dailyUnavailable', 'dailyClaimed', 'dailyClaimBody', 'dailyStreak',
    'dailyStreakBody', 'dailyUsage', 'weeklyUnavailable', 'weeklyClaimed',
    'weeklyClaimBody', 'weeklyUsage', 'workJobs', 'workJobsBody',
    'workUnavailable', 'workComplete', 'workCompleteBody', 'workUsage'
];

test('all supported languages have every economy reward translation', () => {
    assert.deepEqual(Object.keys(STRINGS).sort(), ['de', 'en', 'es', 'fil', 'fr', 'id', 'ja', 'ko', 'pt', 'zh'].sort());
    for (const [language, strings] of Object.entries(STRINGS)) {
        for (const key of REQUIRED_KEYS) {
            assert.equal(typeof strings[key], 'string', language + '.' + key + ' must be a string');
            assert.ok(strings[key].length > 0, language + '.' + key + ' must not be empty');
        }
    }
});

test('reward translations interpolate dynamic values without losing formatting', () => {
    const message = { language: 'fil' };
    const result = translateCommand(message, 'dailyClaimBody', {
        amount: 'K1,250',
        streak: 4,
        wallet: 'K8,500'
    });
    assert.match(result, /K1,250/);
    assert.match(result, /4/);
    assert.match(result, /K8,500/);
    assert.doesNotMatch(result, /\{(?:amount|streak|wallet)\}/);
});

test('unknown language safely falls back to English', () => {
    assert.equal(
        translateCommand({ language: 'xx' }, 'weeklyUsage'),
        STRINGS.en.weeklyUsage
    );
});
