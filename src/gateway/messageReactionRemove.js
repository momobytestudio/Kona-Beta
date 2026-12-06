const { Events, PermissionFlagsBits } = require('discord.js');
const { getReactionRoleConfig, getPairs, findMatchingPair } = require('../lib/reactionRoleHelper');

module.exports = {
  name: Events.MessageReactionRemove,
  async execute(reaction, user) {
    if (user.bot) return;

    try {
      if (reaction.partial) await reaction.fetch();
      if (reaction.message.partial) await reaction.message.fetch();

      const guild = reaction.message.guild;
      if (!guild) return;

      const config = await getReactionRoleConfig(reaction.message.id, guild.id);
      if (!config) return;

      const pairs = getPairs(config);
      if (pairs.length === 0) return;

      const pair = findMatchingPair(pairs, reaction.emoji);
      if (!pair) return;

      const [member, role, botMember] = await Promise.all([
        guild.members.fetch(user.id),
        guild.roles.fetch(pair.roleId),
        guild.members.me || guild.members.fetchMe()
      ]);

      if (!role) {
        console.error(`[ReactionRoles] Configured role ${pair.roleId} was not found in guild ${guild.id}.`);
        return;
      }

      if (!botMember.permissions.has(PermissionFlagsBits.ManageRoles)) {
        console.error(`[ReactionRoles] Missing Manage Roles permission in guild ${guild.id}.`);
        return;
      }

      if (!role.editable) {
        console.error(`[ReactionRoles] Cannot remove role ${role.id} in guild ${guild.id}: role is above or equal to Kona's highest role, or is managed by an integration.`);
        return;
      }

      await member.roles.remove(role, 'Reaction role deselection');
    } catch (error) {
      console.error(`[ReactionRoles] Failed to remove role for user ${user.id} on message ${reaction.message?.id}:`, error);
    }
  }
};
