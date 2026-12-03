function replaceMessageVariables(text, context = {}) {
    if (text == null) return text;
    const member = context.member || null;
    const guild = context.guild || member?.guild || context.message?.guild || null;
    const user = member?.user || context.user || context.message?.author || null;
    const channel = context.channel || context.message?.channel || null;
    const bot = context.client?.user || context.message?.client?.user || guild?.client?.user || null;
    const now = context.now instanceof Date ? context.now : new Date();
    const formatDate = value => value instanceof Date && !Number.isNaN(value.getTime()) ? value.toLocaleDateString() : 'Unknown';
    const values = {
        user: user?.username || 'Unknown', username: user?.username || 'Unknown',
        usertag: user?.tag || user?.username || 'Unknown', userglobalname: user?.globalName || user?.username || 'Unknown',
        displayname: member?.displayName || user?.globalName || user?.username || 'Unknown',
        nickname: member?.displayName || user?.globalName || user?.username || 'Unknown',
        user_nick: member?.displayName || user?.globalName || user?.username || 'Unknown',
        userid: user?.id || 'Unknown', usermention: user?.id ? '<@' + user.id + '>' : 'Unknown',
        mention: user?.id ? '<@' + user.id + '>' : 'Unknown',
        useravatar: user?.displayAvatarURL?.({ size: 256 }) || '', avatar: user?.displayAvatarURL?.({ size: 256 }) || '',
        usercreatedat: formatDate(user?.createdAt), createdat: formatDate(user?.createdAt), usercreatedate: formatDate(user?.createdAt), user_createdate: formatDate(user?.createdAt),
        usercreatedtimestamp: user?.createdTimestamp ? String(Math.floor(user.createdTimestamp / 1000)) : 'Unknown',
        joinedat: formatDate(member?.joinedAt), joindate: formatDate(member?.joinedAt),
        joinedtimestamp: member?.joinedTimestamp ? String(Math.floor(member.joinedTimestamp / 1000)) : 'Unknown',
        server: guild?.name || 'Unknown', servername: guild?.name || 'Unknown', serverid: guild?.id || 'Unknown',
        servericon: guild?.iconURL?.({ size: 256 }) || '', server_icon: guild?.iconURL?.({ size: 256 }) || '',
        servercreatedat: formatDate(guild?.createdAt), servercreatedtimestamp: guild?.createdTimestamp ? String(Math.floor(guild.createdTimestamp / 1000)) : 'Unknown',
        membercount: guild?.memberCount == null ? 'Unknown' : String(guild.memberCount), count: guild?.memberCount == null ? 'Unknown' : String(guild.memberCount),
        channel: channel?.id ? '<#' + channel.id + '>' : '', channelmention: channel?.id ? '<#' + channel.id + '>' : '', channelname: channel?.name || '', channelid: channel?.id || '', channeltopic: channel?.topic || '',
        bot: bot?.username || 'Kona', botname: bot?.username || 'Kona', botid: bot?.id || 'Unknown', botmention: bot?.id ? '<@' + bot.id + '>' : 'Unknown', botavatar: bot?.displayAvatarURL?.({ size: 256 }) || '',
        date: now.toLocaleDateString(), time: now.toLocaleTimeString(), timestamp: '<t:' + Math.floor(now.getTime() / 1000) + ':F>',
        owner: guild?.ownerId ? '<@' + guild.ownerId + '>' : 'Unknown', ownerid: guild?.ownerId || 'Unknown', serverowner: guild?.ownerId ? '<@' + guild.ownerId + '>' : 'Unknown', serverownerid: guild?.ownerId || 'Unknown', boostcount: guild?.premiumSubscriptionCount == null ? '0' : String(guild.premiumSubscriptionCount), boosttier: guild?.premiumTier == null ? '0' : String(guild.premiumTier)
    };
    return String(text).replace(/\{([a-zA-Z_]+)\}/g, (match, key) => Object.prototype.hasOwnProperty.call(values, key.toLowerCase()) ? String(values[key.toLowerCase()]) : match);
}
module.exports = { replaceMessageVariables };
