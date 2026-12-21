const { getMessageConfig, buildMessagePayload } = require("../lib/createEmbedConfig");

module.exports = {
  name: "boostEvent",
  async init(client) {
    client.on("guildMemberUpdate", async (oldMember, newMember) => {
      const previouslyBoosting = Boolean(oldMember.premiumSinceTimestamp || oldMember.premiumSince);
      const currentlyBoosting = Boolean(newMember.premiumSinceTimestamp || newMember.premiumSince);
      if (previouslyBoosting || !currentlyBoosting) return;
      try {
        const config = await getMessageConfig(newMember.guild.id, "boost");
        if (!config || config.enabled === false) return;
        const channelId = config.channel_id || newMember.guild.systemChannelId;
        if (!channelId) return;
        const channel = await newMember.guild.channels.fetch(channelId).catch(() => null);
        if (!channel || !channel.isTextBased()) return;
        const payload = buildMessagePayload(config, { member: newMember, guild: newMember.guild, channel });
        if (payload) await channel.send(payload);
      } catch (error) {
        console.error("[Create Embed] Boost announcement failed:", error.message);
      }
    });
  }
};
