const {
    SlashCommandBuilder,
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    MessageFlags
} = require('discord.js');
const { QueryTypes } = require('sequelize');
const config = require('../../../config');
const sequelize = require('../../../data/sequelize');
const { getTeamRole, isDeveloperRole } = require('../../../lib/teamAccess');

const MAX_TABLES_DISPLAYED = 25;

function buildContainer(title, body) {
    return new ContainerBuilder()
        .setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## ' + title))
        .addSeparatorComponents(
            new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
        )
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body))
        .addSeparatorComponents(
            new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
        )
        .addTextDisplayComponents(
            new TextDisplayBuilder().setContent('-# Read-only diagnostics | ' + config.BOT_NAME)
        );
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('dbstatus')
        .setDescription('View Kona database health and table statistics'),

    name: 'dbstatus',
    aliases: ['database', 'db'],
    description: 'View database health and table statistics',
    category: 'owner',
    developerOnly: true,

    async execute(interactionOrMessage) {
        const isSlash = interactionOrMessage.isChatInputCommand?.() === true;
        const userId = isSlash
            ? interactionOrMessage.user.id
            : interactionOrMessage.author.id;

        const teamRole = userId === config.OWNER_ID ? null : await getTeamRole(userId);
        if (userId !== config.OWNER_ID && !isDeveloperRole(teamRole)) {
            if (isSlash) {
                return interactionOrMessage.reply({
                    content: 'This command is restricted to Kona developers.',
                    flags: MessageFlags.Ephemeral
                });
            }
            return;
        }

        if (isSlash) {
            await interactionOrMessage.deferReply({ flags: MessageFlags.Ephemeral });
        }

        let payload;
        try {
            const startedAt = process.hrtime.bigint();
            const [databaseInfo] = await sequelize.query(
                'SELECT current_database() AS database',
                { type: QueryTypes.SELECT }
            );
            const latencyMs = Number(process.hrtime.bigint() - startedAt) / 1e6;

            const queryInterface = sequelize.getQueryInterface();
            const tables = await queryInterface.showAllTables();
            const tableStats = [];

            for (const table of tables.slice(0, MAX_TABLES_DISPLAYED)) {
                const tableName = typeof table === 'string'
                    ? table
                    : [table.schema, table.tableName].filter(Boolean).join('.');
                try {
                    const quotedTable = queryInterface.queryGenerator.quoteTable(table);
                    const [result] = await sequelize.query(
                        'SELECT COUNT(*)::text AS count FROM ' + quotedTable,
                        { type: QueryTypes.SELECT }
                    );
                    tableStats.push('• `' + tableName + '` — ' + BigInt(result.count).toLocaleString() + ' rows');
                } catch (_) {
                    tableStats.push('• `' + tableName + '` — count unavailable');
                }
            }

            const host = String(sequelize.config.host || '');
            const provider = host.toLowerCase().endsWith('.neon.tech') ? 'Neon PostgreSQL' : 'PostgreSQL';
            const lines = [
                '🟢 **Connection:** Healthy',
                '**Provider:** ' + provider,
                '**Database:** ' + String(databaseInfo.database),
                '**Query latency:** ' + latencyMs.toFixed(1) + ' ms',
                '**Tables detected:** ' + tables.length
            ];

            const tableText = tableStats.length ? tableStats.join('\n') : 'No tables found.';
            const omitted = tables.length - tableStats.length;
            const suffix = omitted > 0 ? '\n… and ' + omitted + ' more table(s).' : '';
            payload = {
                components: [buildContainer('Database Status', lines.join('\n') + '\n\n### Tables and row counts\n' + tableText + suffix)],
                flags: MessageFlags.IsComponentsV2
            };
        } catch (_) {
            payload = {
                components: [buildContainer(
                    'Database Status',
                    '🔴 **Connection:** Failed\nKona could not complete the database health check. Check the bot logs for details.'
                )],
                flags: MessageFlags.IsComponentsV2
            };
        }

        if (isSlash) {
            return interactionOrMessage.editReply(payload);
        }
        return interactionOrMessage.reply(payload);
    }
};
