const { GuildLanguage } = require('../data/models');

const LANGUAGES = Object.freeze({
    en: 'English',
    fil: 'Filipino',
    es: 'Spanish',
    pt: 'Portuguese',
    fr: 'French',
    de: 'German',
    ja: 'Japanese',
    ko: 'Korean',
    zh: 'Chinese (Simplified)',
    id: 'Indonesian'
});

const STRINGS = {
    en: { languageSet: 'This server language is now **{language}**.', languageCurrent: 'This server currently uses **{language}**.', languageInvalid: 'Unsupported language. Use `{prefix}language list` to see supported languages.', languageList: '**Supported languages**\n{languages}', languageUsage: 'Use `{prefix}language set <code>` or `{prefix}language list`.' },
    fil: { languageSet: 'Ang wika ng server na ito ay **{language}** na.', languageCurrent: 'Kasalukuyang ginagamit ng server na ito ang **{language}**.', languageInvalid: 'Hindi suportadong wika. Gamitin ang `{prefix}language list`.', languageList: '**Mga suportadong wika**\n{languages}', languageUsage: 'Gamitin ang `{prefix}language set <code>` o `{prefix}language list`.' },
    es: { languageSet: 'El idioma del servidor ahora es **{language}**.', languageCurrent: 'Este servidor usa actualmente **{language}**.', languageInvalid: 'Idioma no compatible. Usa `{prefix}language list`.', languageList: '**Idiomas disponibles**\n{languages}', languageUsage: 'Usa `{prefix}language set <code>` o `{prefix}language list`.' },
    pt: { languageSet: 'O idioma deste servidor agora é **{language}**.', languageCurrent: 'Este servidor usa **{language}**.', languageInvalid: 'Idioma não suportado. Use `{prefix}language list`.', languageList: '**Idiomas disponíveis**\n{languages}', languageUsage: 'Use `{prefix}language set <code>` ou `{prefix}language list`.' },
    fr: { languageSet: 'La langue de ce serveur est maintenant **{language}**.', languageCurrent: 'Ce serveur utilise actuellement **{language}**.', languageInvalid: 'Langue non prise en charge. Utilisez `{prefix}language list`.', languageList: '**Langues prises en charge**\n{languages}', languageUsage: 'Utilisez `{prefix}language set <code>` ou `{prefix}language list`.' },
    de: { languageSet: 'Die Serversprache ist jetzt **{language}**.', languageCurrent: 'Dieser Server verwendet derzeit **{language}**.', languageInvalid: 'Nicht unterstützte Sprache. Nutze `{prefix}language list`.', languageList: '**Unterstützte Sprachen**\n{languages}', languageUsage: 'Nutze `{prefix}language set <code>` oder `{prefix}language list`.' },
    ja: { languageSet: 'このサーバーの言語は **{language}** に設定されました。', languageCurrent: 'このサーバーの現在の言語は **{language}** です。', languageInvalid: '対応していない言語です。`{prefix}language list` を使用してください。', languageList: '**対応言語**\n{languages}', languageUsage: '`{prefix}language set <code>` または `{prefix}language list` を使用してください。' },
    ko: { languageSet: '이 서버의 언어가 **{language}**(으)로 설정되었습니다.', languageCurrent: '이 서버의 현재 언어는 **{language}**입니다.', languageInvalid: '지원하지 않는 언어입니다. `{prefix}language list`를 사용하세요.', languageList: '**지원 언어**\n{languages}', languageUsage: '`{prefix}language set <code>` 또는 `{prefix}language list`를 사용하세요.' },
    zh: { languageSet: '此服务器的语言现已设为 **{language}**。', languageCurrent: '此服务器当前使用 **{language}**。', languageInvalid: '不支持此语言。请使用 `{prefix}language list`。', languageList: '**支持的语言**\n{languages}', languageUsage: '请使用 `{prefix}language set <code>` 或 `{prefix}language list`。' },
    id: { languageSet: 'Bahasa server ini sekarang **{language}**.', languageCurrent: 'Server ini saat ini menggunakan **{language}**.', languageInvalid: 'Bahasa tidak didukung. Gunakan `{prefix}language list`.', languageList: '**Bahasa yang didukung**\n{languages}', languageUsage: 'Gunakan `{prefix}language set <code>` atau `{prefix}language list`.' }
};


Object.assign(STRINGS.en, { commandError: 'Something went wrong while running this command.' });
Object.assign(STRINGS.fil, { commandError: 'Nagkaroon ng problema habang pinapatakbo ang command na ito.' });
Object.assign(STRINGS.es, { commandError: 'Ocurrió un error al ejecutar este comando.' });
Object.assign(STRINGS.pt, { commandError: 'Ocorreu um erro ao executar este comando.' });
Object.assign(STRINGS.fr, { commandError: 'Une erreur est survenue lors de l’exécution de cette commande.' });
Object.assign(STRINGS.de, { commandError: 'Beim Ausführen dieses Befehls ist ein Fehler aufgetreten.' });
Object.assign(STRINGS.ja, { commandError: 'このコマンドの実行中にエラーが発生しました。' });
Object.assign(STRINGS.ko, { commandError: '이 명령어를 실행하는 중 오류가 발생했습니다.' });
Object.assign(STRINGS.zh, { commandError: '执行此命令时发生错误。' });
Object.assign(STRINGS.id, { commandError: 'Terjadi kesalahan saat menjalankan perintah ini.' });

const languageCache = new Map();
const CACHE_TTL = 30000;

function translate(language, key, vars = {}) {
    const template = STRINGS[language]?.[key] || STRINGS.en[key] || key;
    return template.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? ''));
}

async function getGuildLanguage(guildId) {
    if (!guildId) return 'en';
    const cached = languageCache.get(guildId);
    if (cached && Date.now() - cached.at < CACHE_TTL) return cached.language;
    try {
        const row = await GuildLanguage.findOne({ where: { guildId }, attributes: ['language'], raw: true });
        const language = LANGUAGES[row?.language] ? row.language : 'en';
        languageCache.set(guildId, { language, at: Date.now() });
        return language;
    } catch {
        return 'en';
    }
}

function clearGuildLanguageCache(guildId) {
    if (guildId) languageCache.delete(guildId);
    else languageCache.clear();
}

module.exports = { LANGUAGES, STRINGS, translate, getGuildLanguage, clearGuildLanguageCache };
