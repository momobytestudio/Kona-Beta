const { Events } = require('discord.js');
const { reconcilePresence } = require('./trackVanityRoles');

module.exports = {
    name: Events.GuildMemberAdd,
    async execute(member) {
        try {
            // A joining member may already have a cached presence. If Discord has not
            // supplied it yet, PresenceUpdate will perform the vanity-status check.
            if (member.presence) await reconcilePresence(member.presence);
        } catch (error) {
            console.error('[VANITY_ROLES] Failed to check joining member custom status:', error.message);
        }
    },
};
