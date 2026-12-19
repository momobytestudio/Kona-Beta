// © Author: itsfizys
// https://discord.gg/aerox



const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
const config = require('../../../config');

module.exports = {
    name: 'ownerhelp',
    description: 'List owner and team management commands',
    aliases: ['ohelp', 'ownerh'],
    ownerOnly: true,

    async execute(message, args) {
        if (message.author.id !== config.OWNER_ID) return;

        const container = new ContainerBuilder().setAccentColor(0x2B2D31)
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent('**Owner & Team Commands**')
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    '> **team**, **adminlock**, **commandlock**, **commandunlock**, **dm**, **errorlog**, **eval**, **guildinvite**, **guildleave**, **listservers**, **noprefix**, **reboot**, **maintenance**, **setstatus**, **kona**, **dbstatus**'
                )
            )
            .addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
            )
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`-# Admin restricted access | ${config.BOT_NAME}`)
            );

        return message.reply({
            components: [container],
            flags: MessageFlags.IsComponentsV2
        });
    }
};

/**
 * Project: Melon
 * Author: itsfizys (Aegis)
 * Organization: AeroX Development
 * GitHub: https://github.com/itsfizys
 * License: Custom
 * © 2026 AeroX Development. All rights reserved.
 */