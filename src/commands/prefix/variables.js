const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const sections = [
 { title: 'User Variables', values: [
  '`{user}` / `{username}` — username', '`{displayName}` / `{nickname}` — display name',
  '`{userid}` — user ID', '`{userMention}` / `{mention}` — mention',
  '`{userAvatar}` / `{avatar}` — avatar URL', '`{userTag}` — username and tag',
  '`{userGlobalName}` — global display name', '`{userCreatedAt}` / `{createdAt}` — account creation date',
  '`{userCreatedTimestamp}` — account creation timestamp', '`{joinedAt}` / `{joinDate}` — server join date',
  '`{joinedTimestamp}` — server join timestamp'
 ]},
 { title: 'Server Variables', values: [
  '`{server}` / `{serverName}` — server name', '`{serverid}` — server ID', '`{serverIcon}` — server icon URL',
  '`{memberCount}` / `{count}` — this server’s member count', '`{owner}` / `{serverOwner}` — owner mention',
  '`{ownerId}` / `{serverOwnerId}` — owner ID', '`{serverCreatedAt}` / `{serverCreatedTimestamp}` — creation date or timestamp',
  '`{boostCount}` / `{boostTier}` — boost count and tier'
 ]},
 { title: 'Channel Variables', values: [
  '`{channel}` / `{channelMention}` — channel mention', '`{channelName}` — channel name',
  '`{channelId}` — channel ID', '`{channelTopic}` — channel topic'
 ]},
 { title: 'Bot, Time & Global Variables', values: [
  '`{bot}` / `{botName}` — Kona’s name', '`{botId}` — Kona’s ID', '`{botMention}` — Kona mention',
  '`{botAvatar}` — Kona avatar URL', '`{date}` — current date', '`{time}` — current time',
  '`{timestamp}` — Discord timestamp', '`{users}` / `{totalUsers}` — total cached members across Kona’s servers',
  '`{servers}` / `{totalServers}` — servers Kona is in', '`{uptime}` — Kona’s uptime'
 ]}
];
module.exports = {
 name: 'variables', aliases: ['vars', 'variable'],
 description: 'Show placeholders available for customizable messages.',
 async execute(message) {
  const container = new ContainerBuilder().setAccentColor(0x2B2D31)
   .addTextDisplayComponents(new TextDisplayBuilder().setContent('### Kona Message Variables'))
   .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
   .addTextDisplayComponents(new TextDisplayBuilder().setContent('Use these placeholders in supported messages, including **crembed**, **sendmessage**, welcome/goodbye messages, and owner-only **setstatus**.'));
  for (const section of sections) {
   container.addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true));
   container.addTextDisplayComponents(new TextDisplayBuilder().setContent('**' + section.title + '**\n' + section.values.map(v => '• ' + v).join('\n')));
  }
  container.addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
   .addTextDisplayComponents(new TextDisplayBuilder().setContent('-# User and join placeholders need a member context. Global user totals are cached estimates.'));
  return message.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
 }
};
