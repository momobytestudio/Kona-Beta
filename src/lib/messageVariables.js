function formatUptime(seconds) {
    const total = Math.max(0, Math.floor(Number(seconds) || 0));
    const days = Math.floor(total / 86400);
    const hours = Math.floor((total % 86400) / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const parts = [];
    if (days) parts.push(days + 'd');
    if (hours) parts.push(hours + 'h');
    if (minutes || !parts.length) parts.push(minutes + 'm');
    return parts.join(' ');
}
function replaceMessageVariables(text, context = {}) {
    if (text == null) return text;
    const member = context.member || null;
    const guild = context.guild || member?.guild || context.message?.guild || null;
    const user = member?.user || context.user || context.message?.author || null;
    const channel = context.channel || context.message?.channel || null;
    const client = context.client || context.message?.client || guild?.client || null;
    const bot = client?.user || null;
    const now = context.now instanceof Date ? context.now : new Date();
    const formatDate = value => value instanceof Date && !Number.isNaN(value.getTime()) ? value.toLocaleDateString() : 'Unknown';
    const totalUsers = client?.guilds?.cache ? client.guilds.cache.reduce((n, g) => n + (Number(g.memberCount) || 0), 0) : null;
    const totalServers = client?.guilds?.cache?.size ?? null;
    const values = {
        user: user?.username || 'Unknown', username: user?.username || 'Unknown',
        usertag: user?.tag || user?.username || 'Unknown', userglobalname: user?.globalName || user?.username || 'Unknown',
        displayname: member?.displayName || user?.globalName || user?.username || 'Unknown',
        nickname: member?.displayName || user?.globalName || user?.username || 'Unknown',
        user_nick: member?.displayName || user?.globalName || user?.username || 'Unknown',
        userid: user?.id || 'Unknown', usermention: user?.id ? '<@' + user.id + '>' : 'Unknown',
        'user.mention': user?.id ? '<@' + user.id + '>' : 'Unknown',
        'user.avatar': user?.displayAvatarURL?.({ size: 256 }) || '',
        'server.icon': guild?.iconURL?.({ size: 256 }) || '',
        mention: user?.id ? '<@' + user.id + '>' : 'Unknown',
        useravatar: user?.displayAvatarURL?.({ size: 256 }) || '', avatar: user?.displayAvatarURL?.({ size: 256 }) || '',
        usercreatedat: formatDate(user?.createdAt), createdat: formatDate(user?.createdAt),
        usercreatedtimestamp: user?.createdTimestamp ? String(Math.floor(user.createdTimestamp / 1000)) : 'Unknown',
        joinedat: formatDate(member?.joinedAt), joindate: formatDate(member?.joinedAt),
        joinedtimestamp: member?.joinedTimestamp ? String(Math.floor(member.joinedTimestamp / 1000)) : 'Unknown',
        server: guild?.name || 'Unknown', servername: guild?.name || 'Unknown', serverid: guild?.id || 'Unknown',
        servericon: guild?.iconURL?.({ size: 256 }) || '',
        servercreatedat: formatDate(guild?.createdAt), servercreatedtimestamp: guild?.createdTimestamp ? String(Math.floor(guild.createdTimestamp / 1000)) : 'Unknown',
        membercount: guild?.memberCount == null ? 'Unknown' : String(guild.memberCount), count: guild?.memberCount == null ? 'Unknown' : String(guild.memberCount),
        channel: channel?.id ? '<#' + channel.id + '>' : '', channelmention: channel?.id ? '<#' + channel.id + '>' : '',
        channelname: channel?.name || '', channelid: channel?.id || '', channeltopic: channel?.topic || '',
        bot: bot?.username || 'Kona', botname: bot?.username || 'Kona', botid: bot?.id || 'Unknown',
        botmention: bot?.id ? '<@' + bot.id + '>' : 'Unknown', botavatar: bot?.displayAvatarURL?.({ size: 256 }) || '',
        date: now.toLocaleDateString(), time: now.toLocaleTimeString(), timestamp: '<t:' + Math.floor(now.getTime() / 1000) + ':F>',
        owner: guild?.ownerId ? '<@' + guild.ownerId + '>' : 'Unknown', ownerid: guild?.ownerId || 'Unknown',
        serverowner: guild?.ownerId ? '<@' + guild.ownerId + '>' : 'Unknown', serverownerid: guild?.ownerId || 'Unknown',
        boostcount: guild?.premiumSubscriptionCount == null ? '0' : String(guild.premiumSubscriptionCount),
        boosttier: guild?.premiumTier == null ? '0' : String(guild.premiumTier),
        users: totalUsers == null ? 'Unknown' : String(totalUsers), totalusers: totalUsers == null ? 'Unknown' : String(totalUsers),
        servers: totalServers == null ? 'Unknown' : String(totalServers), totalservers: totalServers == null ? 'Unknown' : String(totalServers),
        uptime: client?.uptime == null ? formatUptime(process.uptime()) : formatUptime(client.uptime / 1000)
    };
    return String(text).replace(/\{([a-zA-Z_.]+)\}/g, (match, key) =>
        Object.prototype.hasOwnProperty.call(values, key.toLowerCase()) ? String(values[key.toLowerCase()]) : match);
}
module.exports = { replaceMessageVariables, formatUptime };
