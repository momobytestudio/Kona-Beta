const models = require('../data/models');
const { ErrorLog } = models;
const RETENTION_LIMIT = 1000;
const SECRET_PATTERNS = [
    /(token|password|secret|api[_-]?key|authorization)(["']?\\s*[:=]\\s*["']?)(?:Bearer\\s+)?[^\\s,;"}]+(?:\\s+[^\\s,;"}]+)?/gi,
    /(postgres(?:ql)?:\\/\\/)[^\\s'"]+/gi
];

function sanitize(value) {
    let text = String(value ?? 'Unknown');
    for (const pattern of SECRET_PATTERNS) text = text.replace(pattern, (match, a, b) => b ? `${a}${b}[REDACTED]` : '[REDACTED]');
    return text.slice(0, 12000);
}

async function record(error, context = 'Unknown', metadata = {}) {
    try {
        await models.dbReady;
        const err = error instanceof Error ? error : new Error(String(error));
        await ErrorLog.create({
            level: metadata.level || 'error',
            context: sanitize(context).slice(0, 180),
            errorName: sanitize(err.name || 'Error').slice(0, 120),
            message: sanitize(err.message || String(err)),
            stack: err.stack ? sanitize(err.stack) : null,
            guildId: metadata.guildId ? String(metadata.guildId) : null,
            commandName: metadata.commandName ? sanitize(metadata.commandName).slice(0, 100) : null
        });
        const excess = await ErrorLog.count() - RETENTION_LIMIT;
        if (excess > 0) {
            const oldest = await ErrorLog.findAll({ attributes: ['id'], order: [['createdAt', 'ASC']], limit: excess, raw: true });
            if (oldest.length) await ErrorLog.destroy({ where: { id: oldest.map(row => row.id) } });
        }
    } catch (loggingError) {
        console.error('[ERROR STORE] Failed to persist error:', loggingError.message);
    }
}

module.exports = { record, sanitize, RETENTION_LIMIT };
