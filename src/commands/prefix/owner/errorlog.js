const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const config = require('../../../config');
const { ErrorLog } = require('../../../data/models');
const { createPaginationSession } = require('../../../lib/pagination');
const { sanitize } = require('../../../lib/errorLogStore');
const { getTeamRole, isDeveloperRole } = require('../../../lib/teamAccess');

const LOGS_PER_PAGE = 5;
const MAX_DISPLAY = 1000;

function container(title, body) {
    return new ContainerBuilder().setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# Admin restricted access | ${config.BOT_NAME}`));
}

module.exports = {
    name: 'errorlog',
    description: 'View persistent bot error logs',
    aliases: ['errorlogs', 'errors', 'errs'],
    developerOnly: true,

    async execute(message, args) {
        const isOwner = message.author.id === config.OWNER_ID;
        const teamRole = isOwner ? null : await getTeamRole(message.author.id);
        if (!isOwner && !isDeveloperRole(teamRole)) return;
        if (args[0]?.toLowerCase() === 'clear') {
            if (!isOwner) return message.reply({ components: [container('**Owner only**', '> Only the bot owner can clear stored error logs.')], flags: MessageFlags.IsComponentsV2 });
            const deleted = await ErrorLog.destroy({ where: {} });
            return message.reply({ components: [container('**Error Logs**', `> Cleared **${deleted}** stored error log(s).`)], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } });
        }

        const logs = await ErrorLog.findAll({
            order: [['createdAt', 'DESC']],
            limit: MAX_DISPLAY,
            raw: true
        });
        if (!logs.length) {
            return message.reply({ components: [container('**Error Logs**', '> No errors logged.')], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } });
        }

        const pages = [];
        for (let i = 0; i < logs.length; i += LOGS_PER_PAGE) pages.push(logs.slice(i, i + LOGS_PER_PAGE));
        const renderPage = (pageIndex, pageLogs) => {
            const body = pageLogs.map((log, index) => {
                const number = pageIndex * LOGS_PER_PAGE + index + 1;
                const time = new Date(log.createdAt).toLocaleString();
                const stack = log.stack ? `\nStack: ${sanitize(log.stack).slice(0, 180)}` : '';
                return `**${number}. [${sanitize(log.level).toUpperCase()}] ${sanitize(log.context)}** — \`${time}\`\n${sanitize(log.errorName)}: ${sanitize(log.message).slice(0, 260)}${stack}`;
            }).join('\n\n');
            const view = container('**Error Logs**', body);
            view.addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# Page ${pageIndex + 1}/${pages.length} · ${logs.length} stored errors`));
            return view;
        };

        const pagination = createPaginationSession({
            interactionOrMessage: message,
            pages,
            renderPage,
            userId: message.author.id,
            initialPage: 0,
            timeout: 300000
        });
        await pagination.renderInitial();
    }
}
