// © Author: itsfizys
// https://discord.gg/aerox



const { SlashCommandBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('vanity')
        .setDescription('Manage reward roles for members using this server's Discord Guild Tag')
        .addSubcommand(subcommand =>
            subcommand
                .setName('setup')
                .setDescription('Configure the Guild Tag reward role for your server')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('config')
                .setDescription('View the Guild Tag reward role configuration')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('reset')
                .setDescription('Reset the Guild Tag reward role configuration')
        ),

    name: 'vanity',
    aliases: [],
    description: 'Manage Discord Guild Tag reward roles',

    async execute(interactionOrMessage, args = []) {
        const isSlashCommand = interactionOrMessage.isCommand && interactionOrMessage.isCommand();
        const subcommandsPath = path.join(__dirname, 'subcommands');
        const subcommandFiles = fs.readdirSync(subcommandsPath).filter(file => file.endsWith('.js'));

        let subcommandName;
        
        if (isSlashCommand) {
            subcommandName = interactionOrMessage.options.getSubcommand();
        } else {
            subcommandName = args[0];
            if (!subcommandName) {
                const { ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize, MessageFlags } = require('discord.js');
                const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                    .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent('# Guild Tag Role Commands')
                    )
                    .addSeparatorComponents(
                        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)
                    )
                    .addTextDisplayComponents(
                        new TextDisplayBuilder().setContent(
                            'Available subcommands:\n' +
                            '- vanity setup - Configure the reward role\n' +
                            '- vanity config - View the current configuration\n' +
                            '- vanity reset - Delete the configuration and tracking data\n\n' +
                            'Features:\n' +
                            '- Grants the role when a member enables this server as their Discord Guild Tag\n' +
                            '- Removes the role when they disable the tag or switch to another server\n' +
                            '- Leaves manually assigned roles untouched'
                        )
                    );
                
                return interactionOrMessage.reply({
                    components: [container],
                    flags: MessageFlags.IsComponentsV2
                });
            }
        }

        const subcommandFile = subcommandFiles.find(file => file === `${subcommandName}.js`);
        
        if (!subcommandFile) {
            const { ContainerBuilder, TextDisplayBuilder, MessageFlags } = require('discord.js');
            const container = new ContainerBuilder().setAccentColor(0x2B2D31)
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(`Unknown subcommand: ${subcommandName}`)
                );
            
            return interactionOrMessage.reply({
                components: [container],
                flags: MessageFlags.IsComponentsV2,
                ephemeral: true
            });
        }

        const subcommand = require(path.join(subcommandsPath, subcommandFile));
        await subcommand.execute(interactionOrMessage, args.slice(1));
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