const { ContainerBuilder, TextDisplayBuilder, MessageFlags } = require('discord.js');
const { WelcomeConfig, GuildConfig } = require('../../../data/models');
module.exports = {
    name: 'add',
    description: 'Set a welcome message using a custom template',
    async execute(ctx) {
        const member = ctx.member;
        const guild = ctx.guild;
        const isSlash = typeof ctx.isChatInputCommand === 'function' && ctx.isChatInputCommand();
        const fail = text => {
            const box = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(text));
            return ctx.reply({ components: [box], flags: MessageFlags.IsComponentsV2 | (isSlash ? MessageFlags.Ephemeral : 0) });
        };
        if (!member?.permissions?.has('Administrator')) return fail('You need **Administrator** permission to use this command.');
        let channel;
        let template;
        if (isSlash) {
            channel = ctx.options.getChannel('channel');
            template = ctx.options.getString('template');
        } else {
            const match = String(ctx.content || '').match(/\bwelcome\s+add\s+<#(\d+)>\s*([\s\S]*)$/i);
            if (!match) return fail('Usage: ,welcome add #channel <template>');
            channel = guild.channels.cache.get(match[1]);
            template = match[2];
        }
        if (!channel || channel.guildId !== guild.id || !channel.isTextBased()) return fail('Please mention a valid text channel in this server.');
        if (!template?.trim()) return fail('You need to provide a welcome template after the channel mention.');
        await WelcomeConfig.upsert({ guildId: guild.id, channelId: channel.id, type: 'template', message: template.trim() });
        await GuildConfig.upsert({ guildId: guild.id, welcomeInOn: true });
        const box = new ContainerBuilder().setAccentColor(0x2B2D31)
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(
                '### Welcome Template Saved\n**Channel:** <#' + channel.id + '>\n**Format:** Custom $v template\nWelcome messages are now enabled. Use welcome test to preview it.'
            ));
        return ctx.reply({ components: [box], flags: MessageFlags.IsComponentsV2 });
    }
};
