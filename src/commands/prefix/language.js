const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags, PermissionFlagsBits } = require('discord.js');
const { GuildLanguage } = require('../../data/models');
const { LANGUAGES, translate, getGuildLanguage, clearGuildLanguageCache } = require('../../lib/localization');
const config = require('../../config');

function reply(message, content) {
    const container = new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('**Kona Languages**'))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(content))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# ${config.BOT_NAME}`));
    return message.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
}

module.exports = {
    name: 'language',
    aliases: ['lang', 'languages'],
    description: 'Set this server’s language',
    category: 'general',
    async execute(message, args = []) {
        if (!message.guild) return reply(message, message.t?.('languageGuildOnly') || 'This command can only be used in a server.');
        const prefix = await require('../../data/models').GuildPrefix.getPrefix(message.guildId) || config.PREFIX;
        const sub = (args[0] || '').toLowerCase();
        if (sub === 'list') {
            const rows = Object.entries(LANGUAGES).map(([code, name]) => `• \`${code}\` — ${name}`).join('\n');
            const lang = await getGuildLanguage(message.guildId);
            return reply(message, translate(lang, 'languageList', { languages: rows }));
        }
        if (sub === 'set') {
            if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) return reply(message, translate(await getGuildLanguage(message.guildId), 'languagePermission'));
            const code = (args[1] || '').toLowerCase();
            if (!LANGUAGES[code]) {
                const lang = await getGuildLanguage(message.guildId);
                return reply(message, translate(lang, 'languageInvalid', { prefix }));
            }
            await GuildLanguage.upsert({ guildId: message.guildId, language: code });
            clearGuildLanguageCache(message.guildId);
            return reply(message, translate(code, 'languageSet', { language: LANGUAGES[code] }));
        }
        const lang = await getGuildLanguage(message.guildId);
        const current = LANGUAGES[lang] || LANGUAGES.en;
        return reply(message, args[0] ? translate(lang, 'languageUsage', { prefix }) : translate(lang, 'languageCurrent', { language: current }));
    }
};
