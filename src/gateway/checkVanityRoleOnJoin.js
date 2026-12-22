const { Events } = require('discord.js');
const { reconcileMember } = require('./trackVanityRoles');

module.exports = {
    name: Events.GuildMemberAdd,
    async execute(member) {
        try {
            await reconcileMember(member);
        } catch (error) {
            console.error('[VANITY_ROLES] Failed to check joining member Guild Tag:', error.message);
        }
    },
};
