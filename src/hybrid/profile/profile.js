


const {
    SlashCommandBuilder,
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    MediaGalleryBuilder,
    MediaGalleryItemBuilder,
    SeparatorSpacingSize,
    MessageFlags,
    AttachmentBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle
} = require('discord.js');
const path = require('path');
const { NoPrefix, Profile } = require('../../data/models');
const { profileImage } = require('../../lib/profileCard');
const emojis = require('../../emojis.json');
const config = require('../../config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('profile')
        .setDescription('Manage your profile')
        .addSubcommand(subcommand =>
            subcommand
                .setName('view')
                .setDescription('View a user\'s profile')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('The user to view')
                        .setRequired(false)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('description')
                .setDescription('Set your profile description')
                .addStringOption(option =>
                    option.setName('text')
                        .setDescription('Your profile description')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('social')
                .setDescription('Set your social media link')
                .addStringOption(option =>
                    option.setName('platform')
                        .setDescription('Social media platform')
                        .setRequired(true)
                        .addChoices(
                            { name: 'Facebook', value: 'Facebook' },
                            { name: 'Instagram', value: 'Instagram' },
                            { name: 'LinkedIn', value: 'LinkedIn' },
                            { name: 'SnapChat', value: 'Snapchat' },
                            { name: 'YouTube', value: 'YouTube' },
                            { name: 'Website', value: 'Website' },
                            { name: 'TikTok', value: 'Tiktok' },
                            { name: 'Telegram', value: 'Telegram' },
                            { name: 'Spotify', value: 'Spotify' },
                            { name: 'Twitter/X', value: 'Twitter' },
                            { name: 'Twitch', value: 'Twitch' }
                        )
                )
                .addStringOption(option =>
                    option.setName('link')
                        .setDescription('Your profile link')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('background')
                .setDescription('Set your profile card background')
                .addStringOption(option =>
                    option.setName('image')
                        .setDescription('Image URL for your background')
                        .setRequired(true)
                )
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('reset')
                .setDescription('Reset your profile (clears description, socials, and background)')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('card')
                .setDescription('View a user\'s profile card image')
                .addUserOption(option =>
                    option.setName('user')
                        .setDescription('The user to view')
                        .setRequired(false)
                )
        ),

    name: 'profile',
    description: 'Manage your profile',
    usage: '[view @user] | [description <text>] | [social <platform> <link>] | [background <url>] | [reset] | [card @user]',

    async execute(interactionOrMessage, args = []) {
        const isSlashCommand = interactionOrMessage.isCommand && interactionOrMessage.isCommand();

        let subcommandName;

        if (isSlashCommand) {
            subcommandName = interactionOrMessage.options.getSubcommand();
        } else {
            subcommandName = args[0]?.toLowerCase();
            if (!subcommandName || !['view', 'description', 'social', 'background', 'reset', 'card'].includes(subcommandName)) {
                subcommandName = 'view';
            } else {
                args = args.slice(1);
            }
        }

        if (subcommandName === 'description') {
            const subcommandsPath = path.join(__dirname, 'subcommands');
            const subcommand = require(path.join(subcommandsPath, 'description.js'));
            return subcommand.execute(interactionOrMessage, args);
        }

        if (subcommandName === 'social') {
            const subcommandsPath = path.join(__dirname, 'subcommands');
            const subcommand = require(path.join(subcommandsPath, 'social.js'));
            return subcommand.execute(interactionOrMessage, args);
        }

        if (subcommandName === 'background') {
            const subcommandsPath = path.join(__dirname, 'subcommands');
            const subcommand = require(path.join(subcommandsPath, 'background.js'));
            return subcommand.execute(interactionOrMessage, args);
        }

        if (subcommandName === 'reset') {
            const subcommandsPath = path.join(__dirname, 'subcommands');
            const subcommand = require(path.join(subcommandsPath, 'reset.js'));
            return subcommand.execute(interactionOrMessage, args);
        }

        if (subcommandName === 'card') {
            const subcommandsPath = path.join(__dirname, 'subcommands');
            const subcommand = require(path.join(subcommandsPath, 'card.js'));
            return subcommand.execute(interactionOrMessage, args);
        }

        let targetUser;
        let reply;

        if (isSlashCommand) {
            await interactionOrMessage.deferReply();
            targetUser = interactionOrMessage.options.getUser('user') || interactionOrMessage.user;
            reply = (content) => interactionOrMessage.editReply(content);
        } else {
            const thinkingMsg = await interactionOrMessage.reply(`${emojis.loading} Loading profile...`);
            const mentionedUser = interactionOrMessage.mentions.users.first();
            targetUser = mentionedUser || interactionOrMessage.author;
            reply = (content) => thinkingMsg.edit({ content: null, ...content });
        }

        try {
            targetUser = await targetUser.fetch(true);
        } catch { }

        let presenceStatus = 'offline';
        try {
            const guild = interactionOrMessage.guild;
            if (guild) {
                const member = await guild.members.fetch(targetUser.id);
                presenceStatus = member?.presence?.status || 'offline';
            }
        } catch { }

        const hasNoPrefix = await NoPrefix.isNoPrefixUser(targetUser.id);

        const userDescription = await Profile.getDescription(targetUser.id);
        const userSocials = await Profile.getSocials(targetUser.id);
        const userBackground = await Profile.getBackground(targetUser.id);

        let profileCardBuffer;
        try {
            const client = interactionOrMessage.client;
            profileCardBuffer = await profileImage(targetUser, {
                botToken: client.token,
                presenceStatus: presenceStatus,
                customBackground: userBackground || undefined
            });
        } catch (error) {

            const container = new ContainerBuilder().setAccentColor(0x2B2D31);
            container.addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`# ${targetUser.username}'s Profile\n*Error generating profile card*`)
            );
            return reply({
                components: [container],
                flags: MessageFlags.IsComponentsV2
            });
        }

        const attachment = new AttachmentBuilder(profileCardBuffer, { name: 'profile.png' });

        const container = new ContainerBuilder().setAccentColor(0x2B2D31);

        container.addMediaGalleryComponents(
            new MediaGalleryBuilder().addItems(
                new MediaGalleryItemBuilder()
                    .setURL('attachment://profile.png')
            )
        );

        if (userDescription) {
            container.addTextDisplayComponents(
                new TextDisplayBuilder().setContent(`*${userDescription}*`)
            );
        }

        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(
                `**NoPrefix:** ${hasNoPrefix ? 'Enabled' : 'Disabled'}`
            )
        );

        const profileLinks = userSocials
            .filter(social => {
                try {
                    const url = new URL(social.link);
                    return url.protocol === 'https:' || url.protocol === 'http:';
                } catch {
                    return false;
                }
            })
            .map(social => {
                const platform = String(social.platform || 'Website');
                const platformKey = platform.toLowerCase();
                const socialEmoji = {
                    facebook: 'facebook',
                    instagram: 'instagram',
                    linkedin: 'linkedin',
                    snapchat: 'snapchat',
                    youtube: 'youtube',
                    tiktok: 'tiktok',
                    telegram: 'telegram',
                    spotify: 'spotify',
                    twitter: 'twitter',
                    twitch: 'twitch',
                    website: 'website'
                };
                const emojiKey = socialEmoji[platformKey];
                const emojiText = emojiKey ? emojis[emojiKey] : null;
                const appEmoji = typeof emojiText === 'string'
                    ? /^<a?:([a-zA-Z0-9_]+):(\\d+)>$/.exec(emojiText)
                    : null;
                const button = new ButtonBuilder()
                    .setStyle(ButtonStyle.Link)
                    .setURL(social.link);

                // These social icons are registered to Kona's application.
                // Application emojis are available across servers, so they can
                // safely use compact icon-only buttons. Unknown or malformed
                // emoji entries always retain a readable platform label.
                if (platformKey === 'website' || !appEmoji) {
                    button.setLabel(platform);
                }

                if (appEmoji) {
                    button.setEmoji({
                        name: appEmoji[1],
                        id: appEmoji[2],
                        animated: emojiText.startsWith('<a:')
                    });
                }

                return button;
            });

        if (profileLinks.length > 0) {
            container.addSeparatorComponents(
                new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small)
            );

            // Discord allows at most five buttons in an action row.
            for (let index = 0; index < profileLinks.length; index += 5) {
                container.addActionRowComponents(
                    new ActionRowBuilder().addComponents(profileLinks.slice(index, index + 5))
                );
            }
        }

        if (targetUser.id === config.OWNER_ID) {
            container.addTextDisplayComponents(
                new TextDisplayBuilder().setContent('-# Developer of Kona')
            );
        }

        await reply({
            components: [container],
            files: [attachment],
            flags: MessageFlags.IsComponentsV2
        });
    }
};

