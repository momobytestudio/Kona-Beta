const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags, ActivityType } = require('discord.js');
const config = require('../../../config');
const { replaceMessageVariables } = require('../../../lib/messageVariables');
const statuses = ['online', 'idle', 'dnd', 'invisible'];
const activityTypes = { playing: ActivityType.Playing, watching: ActivityType.Watching, listening: ActivityType.Listening, competing: ActivityType.Competing };
const statusTimers = new WeakMap();
function applyStatus(client, status, activity, template) {
    const name = replaceMessageVariables(template, { client }).slice(0, 128);
    client.user.setPresence({ status, activities: [{ name, type: activityTypes[activity] }] });
}
module.exports = {
    name: 'setstatus', description: 'Change Kona presence and activity',
    aliases: ['statusset'], ownerOnly: true,
    async execute(message, args) {
        if (message.author.id !== config.OWNER_ID) return;
        const status = (args[0] || '').toLowerCase();
        const activity = (args[1] || '').toLowerCase();
        const activityText = args.slice(2).join(' ').trim();
        if (!statuses.includes(status) || !activityTypes[activity] || !activityText) {
            return message.reply({ content: [
                '**Usage:** `.setstatus <online|idle|dnd|invisible> <playing|watching|listening|competing> <text>`',
                '**Example:** `.setstatus online watching "{users} users across {servers} servers"`',
                '**Variables:** `{users}`, `{servers}`, `{uptime}`, `{bot}`'
            ].join('\n') });
        }
        try {
            applyStatus(message.client, status, activity, activityText);
            const oldTimer = statusTimers.get(message.client);
            if (oldTimer) clearInterval(oldTimer);
            const timer = setInterval(() => {
                if (!message.client.user) return;
                try { applyStatus(message.client, status, activity, activityText); }
                catch (error) { console.error('[setstatus] Dynamic presence refresh failed:', error); }
            }, 60 * 1000);
            timer.unref?.();
            statusTimers.set(message.client, timer);
            config.STATUS.status = status;
            config.STATUS.activity = activityText;
            config.STATUS.activityType = activity;
            const shownText = replaceMessageVariables(activityText, { client: message.client });
            const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(new TextDisplayBuilder().setContent('**Kona Status Updated**'))
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`> **Status:** ${status}\n> **Activity:** ${activity} ${shownText}`))
                .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
                .addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# Admin restricted access | ${config.BOT_NAME}\n-# Dynamic variables refresh every 60 seconds.`));
            return message.reply({ components: [container], flags: MessageFlags.IsComponentsV2 });
        } catch (error) { return message.reply(`Failed to update status: ${error.message}`); }
    }
};
