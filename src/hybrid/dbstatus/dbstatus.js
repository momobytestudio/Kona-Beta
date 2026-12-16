const {
    SlashCommandBuilder,
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    MessageFlags
} = require('discord.js');
const { QueryTypes } = require('sequelize');
const config = require('../../config');
const sequelize = require('../../data/sequelize');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('dbstatus')
        .setDescription('View Kona database health and table statistics'),

    name: 'dbstatus',
    aliases: ['database', 'db'],
    description: 'View database health and table statistics',
    category: 'owner',
    ownerOnly: true,

    async execute(interactionOrMessage) {
        const isSlash = interactionOrMessage.isChatInputCommand?.() === true;
        const userId = isSlash
            ? interactionOrMessage.user.id
            : interactionOrMessage.author.id;

        if (userId !== config.OWNER_ID) {
            if (isSlash) {
                return interactionOrMessage.reply({
                    content: 'This command is restricted to the bot owner.',
                    flags: MessageFlags.Ephemeral
                });
            }
            return;
        }

        if (isSlash) {
            await interactionOrMessage.deferReply({ flags: MessageFlags.Ephemeral });
        }

        const container = new ContainerBuilder().setAccentColor(0x2B2D31);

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

            for (const table of tables) {
                const tableName = typeof table === 'string'
                    ? table
                    : [table.schema, table.tableName].filter(Boolean).join('.');
                try {
                    const quotedTable = queryInterface.queryGenerator.quoteTable(table);
                    const [result] = await sequelize.query(
                        `SELECT COUNT(*)::bigint AS count FROM ${quotedTable}`,
                        { type: QueryTypes.SELECT }
                    );
                    tableStats.push(`• \`${tableName}\` — ${Number(result.count).toLocaleString()} rows`);
                } catch (_) {
                    tableStats.push(`• \`${tableName}\` — count unavailable`);
                }
            }

            const host = String(sequelize.config.host || '');
            const provider = /neon\.tech$/i.test(host) ? 'Neon PostgreSQL' : 'PostgreSQL';
            const tableText = tableStats.length
                ? tableStats.join('\n')
                : 'No tables found.';

            container
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent('## Database Status')
                )
                .addSeparatorComponents(
                    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
                )
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(
                        [
                            '🟢 **Connection:** Healthy',
                            `**Provider:** ${provider}`,
                            `**Database:** ${databaseInfo.database}`,
                            `**Query latency:** ${latencyMs.toFixed(1)} ms`,
                            `**Tables detected:** ${tables.length}`
                        ].join('\n')
                    )
                )
                .addSeparatorComponents(
                    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
                )
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`### Tables and row counts\n${tableText}`)
                )
                .addSeparatorComponents(
                    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
                )
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`-# Read-only diagnostics | ${config.BOT_NAME}`)
                );
        } catch (error) {
            container
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent('## Database Status')
                )
                .addSeparatorComponents(
                    new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
                )
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(
                        `🔴 **Connection:** Failed\n**Error:** ${String(error.message || 'Unknown database error').slice(0, 500)}`
                    )
                )
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`-# Read-only diagnostics | ${config.BOT_NAME}`)
                );
        }

        const payload = {
            components: [container],
            flags: MessageFlags.IsComponentsV2
        };

        if (isSlash) {
            return interactionOrMessage.editReply(payload);
        }
        return interactionOrMessage.reply(payload);
    }
};
