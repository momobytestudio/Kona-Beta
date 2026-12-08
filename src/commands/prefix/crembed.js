const {
    ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder,
    ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle,
    ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize,
    SectionBuilder, ThumbnailBuilder, MediaGalleryBuilder, MediaGalleryItemBuilder,
    AttachmentBuilder, MessageFlags, PermissionFlagsBits, Events
} = require('discord.js');
const { TicketConfig, TicketCategory, WelcomeConfig, FarewellConfig, EmbedTemplate, ReactionRoles } = require('../../data/models');
const { invalidateReactionRoleCache } = require('../../lib/reactionRoleHelper');
const { refreshPanel } = require('../../lib/ticketUtils');
const { toComponentEmoji } = require('../../lib/emojiUtils');
const { getGuildPremiumLimits, getGuildEntitlement } = require('../../lib/premium/entitlements');
const THEME = 0x2B2D31;
const EMBED_THEMES = Object.freeze({
    classic: { label: 'Classic', color: 0x2B2D31, requirement: 'Free', track: 'free', level: 0, description: 'Kona’s original dark appearance.' },
    ocean: { label: 'Ocean', color: 0x2878A8, requirement: 'Supporter', track: 'supporter', level: 1, description: 'A calm deep-blue accent.' },
    crimson: { label: 'Crimson', color: 0xB8323C, requirement: 'Super Supporter', track: 'supporter', level: 2, description: 'A bold red accent.' },
    emerald: { label: 'Emerald', color: 0x23865A, requirement: 'Elite Supporter', track: 'supporter', level: 3, description: 'A rich green accent.' },
    aurora: { label: 'Aurora', color: 0x7656B5, requirement: 'Premium', track: 'paid', level: 1, description: 'A vivid violet accent reserved for paid Premium.' },
    obsidian: { label: 'Obsidian', color: 0xC18B42, requirement: 'Premium Plus', track: 'paid', level: 2, description: 'A warm metallic accent for Premium Plus.' }
});
function themeKeyForColor(color) {
    return Object.entries(EMBED_THEMES).find(([, theme]) => theme.color === color)?.[0] || null;
}
function canUseEmbedTheme(theme, entitlement) {
    if (theme.track === 'free') return true;
    if (theme.track === 'supporter') return (entitlement.supporterLevel || 0) >= theme.level;
    if (theme.track === 'paid') return (entitlement.paidLevel || 0) >= theme.level;
    return false;
}
const TYPES = { ticket: { label: 'Ticket Panel', model: TicketConfig }, welcome: { label: 'Welcome Message', model: WelcomeConfig }, goodbye: { label: 'Goodbye Message', model: FarewellConfig }, reactionroles: { label: 'Reaction Roles', model: ReactionRoles } };

function info(title, description) {
    return new ContainerBuilder().setAccentColor(THEME)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(description || ''));
}
function makeModal(id, title, fields) {
    const result = new ModalBuilder().setCustomId(id).setTitle(title);
    result.addComponents(...fields.map(f => {
        const input = new TextInputBuilder().setCustomId(f.id).setLabel(f.label)
            .setStyle(f.paragraph ? TextInputStyle.Paragraph : TextInputStyle.Short)
            .setRequired(false).setMaxLength(f.max || 4000);
        if (f.value != null && String(f.value).length) input.setValue(String(f.value).slice(0, f.max || 4000));
        if (f.placeholder) input.setPlaceholder(f.placeholder);
        return new ActionRowBuilder().addComponents(input);
    }));
    return result;
}
function validUrl(value) {
    if (!value) return true;
    try { const u = new URL(value); return u.protocol === 'http:' || u.protocol === 'https:'; } catch { return false; }
}
function templateObject(target, data) { return { version: 1, target, data, exportedAt: new Date().toISOString() }; }
async function loadData(guild, target, selectedConfig = null) {
    if (target === 'reactionroles') {
        const config = selectedConfig || await ReactionRoles.findOne({ where: { guildId: guild.id, enabled: true }, order: [['createdAt', 'DESC']] });
        if (!config) return null;
        return { configId: config.id, messageId: config.messageId, channelId: config.channelId, title: config.embedTitle || 'Reaction Roles', description: config.embedDescription || 'React to get a role!', color: config.embedColor == null ? THEME : config.embedColor, themeKey: themeKeyForColor(config.embedColor == null ? THEME : config.embedColor), image: '', thumbnail: config.embedThumbnailUrl || '' };
    }
    const config = await TYPES[target].model.findOne({ where: { guildId: guild.id } });
    if (!config) return null;
    if (target === 'ticket') {
        const categories = await TicketCategory.findAll({ where: { guildId: guild.id } });
        categories.sort((a, b) => (Number(a.sortOrder) || Number(a.id)) - (Number(b.sortOrder) || Number(b.id)));
        return {
            title: config.panelTitle || 'Support Tickets', description: config.panelDescription || '',
            color: config.panelColor == null ? THEME : config.panelColor, themeKey: themeKeyForColor(config.panelColor == null ? THEME : config.panelColor), image: config.panelImage || '',
            thumbnail: config.panelThumbnail || '', placeholder: config.panelPlaceholder || 'Select a category to create a ticket...',
            categories: categories.map(c => ({ id: c.id, name: c.categoryName, emoji: c.emoji || '', description: c.description || '', sortOrder: c.sortOrder || c.id }))
        };
    }
    return { title: config.title || (target === 'welcome' ? 'Welcome' : 'Goodbye'), description: config.description || config.message || '', color: config.color == null ? THEME : config.color, themeKey: themeKeyForColor(config.color == null ? THEME : config.color), image: config.imageUrl || '', thumbnail: config.thumbnailUrl || '' };
}
function renderPreview(target, data) {
    const c = new ContainerBuilder();
    if (data.color != null) c.setAccentColor(data.color);
    const title = data.title || TYPES[target].label;
    const description = data.description || 'Your message description will appear here.';
    if (data.thumbnail && validUrl(data.thumbnail)) {
        c.addSectionComponents(new SectionBuilder().addTextDisplayComponents(new TextDisplayBuilder().setContent('### ' + title + '\n' + description)).setThumbnailAccessory(new ThumbnailBuilder().setURL(data.thumbnail)));
    } else {
        c.addTextDisplayComponents(new TextDisplayBuilder().setContent('### ' + title))
            .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
            .addTextDisplayComponents(new TextDisplayBuilder().setContent(description));
    }
    if (data.image && validUrl(data.image)) c.addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true)).addMediaGalleryComponents(new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder().setURL(data.image)));
    return c;
}
function controls(id, target) {
    const rows = [
        new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ce_content_' + id).setLabel('Edit Text').setStyle(ButtonStyle.Primary), new ButtonBuilder().setCustomId('ce_style_' + id).setLabel('Edit Style').setStyle(ButtonStyle.Secondary), new ButtonBuilder().setCustomId('ce_images_' + id).setLabel('Images').setStyle(ButtonStyle.Secondary), new ButtonBuilder().setCustomId('ce_themes_' + id).setLabel('Themes').setStyle(ButtonStyle.Secondary)),
        new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ce_save_' + id).setLabel('Save Template').setStyle(ButtonStyle.Success), new ButtonBuilder().setCustomId('ce_export_' + id).setLabel('Export JSON').setStyle(ButtonStyle.Secondary), new ButtonBuilder().setCustomId('ce_import_' + id).setLabel('Import JSON').setStyle(ButtonStyle.Secondary), new ButtonBuilder().setCustomId('ce_apply_' + id).setLabel('Load Saved').setStyle(ButtonStyle.Secondary), new ButtonBuilder().setCustomId('ce_manage_' + id).setLabel('Manage Saved').setStyle(ButtonStyle.Secondary)),
        new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ce_publish_' + id).setLabel('Apply Changes').setStyle(ButtonStyle.Success), new ButtonBuilder().setCustomId('ce_cancel_' + id).setLabel('Cancel').setStyle(ButtonStyle.Danger))
    ];
    if (target === 'ticket') rows.splice(1, 0, new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('ce_categories_' + id).setLabel('Edit Category Dropdown').setStyle(ButtonStyle.Secondary)));
    return rows;
}
async function persist(guild, target, data) {
    if (target === 'reactionroles') {
        const config = await ReactionRoles.findOne({ where: { id: data.configId, guildId: guild.id } });
        if (!config) throw new Error('Reaction-role panel configuration was not found.');
        const channel = await guild.channels.fetch(config.channelId);
        if (!channel || !channel.isTextBased()) throw new Error('The reaction-role channel is unavailable.');
        const postedMessage = await channel.messages.fetch(config.messageId);
        const panel = renderPreview(target, data);
        await postedMessage.edit({ components: [panel], flags: MessageFlags.IsComponentsV2 });
        await config.update({ embedTitle: data.title, embedDescription: String(data.description || '').slice(0, 3500), embedColor: data.color == null ? THEME : data.color, embedThumbnailUrl: data.thumbnail || null });
        invalidateReactionRoleCache(config.messageId, guild.id);
        return;
    }
    if (target === 'ticket') {
        await TicketConfig.update({ panelTitle: data.title, panelDescription: String(data.description || '').slice(0, 3700), panelColor: data.color, panelImage: data.image || null, panelThumbnail: data.thumbnail || null, panelPlaceholder: data.placeholder || 'Select a category to create a ticket...' }, { where: { guildId: guild.id } });
        for (const cat of data.categories || []) {
            let existing = await TicketCategory.findOne({ where: { guildId: guild.id, categoryName: cat.name } });
            if (!existing && cat.id) existing = await TicketCategory.findOne({ where: { guildId: guild.id, id: cat.id } });
            if (existing) await existing.update({ categoryName: cat.name, emoji: cat.emoji || null, description: cat.description || null, sortOrder: Number(cat.sortOrder) || Number(cat.id) || existing.id });
        }
        const config = await TicketConfig.findOne({ where: { guildId: guild.id } });
        if (config) await refreshPanel(guild, config);
        return;
    }
    await TYPES[target].model.update({ type: 'container', title: data.title, description: String(data.description || '').slice(0, 3500), message: String(data.description || '').slice(0, 3500), color: data.color, imageUrl: data.image || null, thumbnailUrl: data.thumbnail || null }, { where: { guildId: guild.id } });
}

module.exports = {
    name: 'crembed', aliases: ['createembed', 'customembed'], description: 'Customize ticket, welcome, and goodbye message designs.',
    async execute(message, args = []) {
        if (!message.guild || !message.member) return;
        if (!message.member.permissions.has(PermissionFlagsBits.ManageGuild)) return message.reply('You need **Manage Server** permission to use this command.');
        if (args[0]?.toLowerCase() === 'import') {
            const attachment = message.attachments.first();
            if (!attachment) return message.reply('Attach a JSON template file and run ,crembed import.');
            try {
                const response = await fetch(attachment.url);
                if (!response.ok) throw new Error('Download failed');
                const parsed = await response.json();
                if (parsed.version !== 1 || !TYPES[parsed.target] || !parsed.data) throw new Error('Unsupported template format');
                const templateName = String(parsed.name || attachment.name || (parsed.target + '-imported')).replace(/\.json$/i, '').slice(0, 80);
                const existing = await EmbedTemplate.findOne({ where: { guildId: message.guild.id, name: templateName, target: parsed.target } });
                if (!existing) {
                    const limits = await getGuildPremiumLimits(message.guild.id);
                    const count = await EmbedTemplate.count({ where: { guildId: message.guild.id } });
                    if (count >= limits.savedEmbedTemplates) {
                        return message.reply('This server has reached its saved-template limit (' + count + '/' + limits.savedEmbedTemplates + '). Current tier: ' + (limits.tier === 'free' ? 'Free' : limits.tier.replace(/_/g, ' ')) + '. Upgrade through the premium command to unlock more slots.');
                    }
                }
                if (existing) await existing.update({ templateData: JSON.stringify(parsed) });
                else await EmbedTemplate.create({ guildId: message.guild.id, name: templateName, target: parsed.target, templateData: JSON.stringify(parsed) });
                return message.reply('Template imported and saved as **' + templateName + '**. Run crembed, choose the matching message type, then use **Load Saved** to preview it before applying.');
            } catch (error) { return message.reply('Could not import that template: ' + error.message); }
        }
        const id = message.id;
        const choose = info('Kona Beta Embed Customizer', 'Choose which message design you want to customize. The existing dark layout and design are retained.');
        const targetMenu = new StringSelectMenuBuilder().setCustomId('ce_target_' + id).setPlaceholder('Choose a message type').addOptions(
            new StringSelectMenuOptionBuilder().setLabel('Ticket Panel').setDescription('Panel title, text, images and category dropdown').setValue('ticket'),
            new StringSelectMenuOptionBuilder().setLabel('Welcome Message').setDescription('New member welcome design').setValue('welcome'),
            new StringSelectMenuOptionBuilder().setLabel('Goodbye Message').setDescription('Leaving member message design').setValue('goodbye'),
            new StringSelectMenuOptionBuilder().setLabel('Reaction Roles').setDescription('Customize an existing reaction-role panel').setValue('reactionroles')
        );
        const msg = await message.reply({ components: [choose, new ActionRowBuilder().addComponents(targetMenu)], flags: MessageFlags.IsComponentsV2 });
        let target = null, data = null, selectedReactionRoleConfig = null, selectedSavedTemplateId = null;
        const collector = msg.createMessageComponentCollector({ filter: i => i.user.id === message.author.id && i.customId.endsWith(id), time: 15 * 60 * 1000 });
        const modalPrefix = 'ce_modal_' + id + '_';
        const refresh = async () => {
            const text = '**Target:** ' + TYPES[target].label + '\n' +
                '**Variables:** {user}, {username}, {displayName}, {userid}, {userMention}, {userAvatar}, {createdAt}, {userCreatedAt}, {joinedAt}, {joinedTimestamp}, {server}, {serverid}, {serverIcon}, {memberCount}, {channel}, {channelName}, {channelId}, {channelTopic}, {bot}, {botName}, {botAvatar}, {botId}, {botMention}, {date}, {time}, {timestamp}, {owner}, {serverOwner}, {serverOwnerId}, {serverCreatedAt}, {serverCreatedTimestamp}, {boostCount}, {boostTier}, {userTag}, {userGlobalName}\n' +
                '-# User-specific placeholders are filled in welcome/goodbye messages. Ticket panels are shared, so use server, channel, bot, date, and owner placeholders there.\n' +
                (target === 'ticket' ? '**Dropdown:** ' + data.categories.length + ' categories · ' + data.placeholder + '\n' : '') +
                '\nChanges stay in this preview until you press **Apply Changes**.';
            await msg.edit({ components: [renderPreview(target, data), info('Embed Customizer', text), ...controls(id, target)], flags: MessageFlags.IsComponentsV2 });
        };
        const onModal = async i => {
            if (!i.isModalSubmit() || !i.customId.startsWith(modalPrefix)) return;
            if (i.user.id !== message.author.id) return i.reply({ content: 'This editor belongs to someone else.', ephemeral: true });
            const kind = i.customId.slice(modalPrefix.length);
            if (kind === 'content') {
                data.title = i.fields.getTextInputValue('title').trim();
                data.description = i.fields.getTextInputValue('description').trim();
                if (target === 'ticket') data.placeholder = i.fields.getTextInputValue('placeholder').trim() || 'Select a category to create a ticket...';
            } else if (kind === 'style') {
                const color = i.fields.getTextInputValue('color').trim();
                if (color && color.toLowerCase() !== 'none' && !/^#?[0-9a-f]{6}$/i.test(color)) return i.reply({ content: 'Use a six-digit hex color such as #2B2D31, or type none.', ephemeral: true });
                data.color = !color || color.toLowerCase() === 'none' ? null : parseInt(color.replace('#', ''), 16);
                data.themeKey = null;
            } else if (kind === 'images') {
                data.thumbnail = i.fields.getTextInputValue('thumbnail').trim();
                if (target !== 'reactionroles') data.image = i.fields.getTextInputValue('image').trim();
                if (!validUrl(data.thumbnail) || (target !== 'reactionroles' && !validUrl(data.image))) return i.reply({ content: 'Image links must use HTTP or HTTPS.', ephemeral: true });
            } else if (kind === 'category') {
                const category = data.categories.find(c => Number(c.id) === Number(i.fields.getTextInputValue('categoryId')));
                if (!category) return i.reply({ content: 'Category not found.', ephemeral: true });
                const name = i.fields.getTextInputValue('categoryName').trim();
                if (!name) return i.reply({ content: 'Category name cannot be empty.', ephemeral: true });
                category.name = name;
                const nextEmoji = i.fields.getTextInputValue('categoryEmoji').trim();
                if (nextEmoji && !toComponentEmoji(nextEmoji)) return i.reply({ content: 'Invalid emoji. Use a Unicode emoji or paste the full Discord emoji mention, such as `<:name:emoji_id>` or `<a:name:emoji_id>`.', ephemeral: true });
                category.emoji = nextEmoji;
                category.description = i.fields.getTextInputValue('categoryDescription').trim();
                const order = Number(i.fields.getTextInputValue('categoryOrder'));
                if (Number.isFinite(order) && order > 0) category.sortOrder = order;
            } else if (kind === 'save') {
                const name = i.fields.getTextInputValue('templateName').trim();
                if (!name) return i.reply({ content: 'Enter a template name.', ephemeral: true });
                const existingTemplate = await EmbedTemplate.findOne({ where: { guildId: message.guild.id, name, target } });
                if (!existingTemplate) {
                    const limits = await getGuildPremiumLimits(message.guild.id);
                    const count = await EmbedTemplate.count({ where: { guildId: message.guild.id } });
                    if (count >= limits.savedEmbedTemplates) {
                        return i.reply({ content: 'This server has reached its saved-template limit (' + count + '/' + limits.savedEmbedTemplates + '). Current tier: ' + (limits.tier === 'free' ? 'Free' : limits.tier.replace(/_/g, ' ')) + '. Upgrade through the premium command to unlock more slots.', ephemeral: true });
                    }
                }
                if (existingTemplate) await existingTemplate.update({ templateData: JSON.stringify(templateObject(target, data)) });
                else await EmbedTemplate.create({ guildId: message.guild.id, name, target, templateData: JSON.stringify(templateObject(target, data)) });
                return i.reply({ content: 'Template **' + name + '** saved for this server.', ephemeral: true });
            } else if (kind === 'rename') {
                const name = i.fields.getTextInputValue('templateName').trim();
                if (!name) return i.reply({ content: 'Enter a template name.', ephemeral: true });
                const current = await EmbedTemplate.findOne({ where: { id: selectedSavedTemplateId, guildId: message.guild.id, target } });
                if (!current) return i.reply({ content: 'Saved template not found.', ephemeral: true });
                const duplicate = await EmbedTemplate.findOne({ where: { guildId: message.guild.id, target, name } });
                if (duplicate && String(duplicate.id) !== String(current.id)) return i.reply({ content: 'A template with that name already exists for this message type.', ephemeral: true });
                await current.update({ name });
                return i.reply({ content: 'Template renamed to **' + name + '**.', ephemeral: true });
            } else if (kind === 'import') {
                try {
                    const parsed = JSON.parse(i.fields.getTextInputValue('templateJson'));
                    if (parsed.version !== 1 || parsed.target !== target || !parsed.data) throw new Error('Template type or version does not match.');
                    data = parsed.data;
                } catch (error) { return i.reply({ content: 'Invalid template JSON: ' + error.message, ephemeral: true }); }
            }
            await i.reply({ content: 'Preview updated. Review it before applying.', ephemeral: true });
            await refresh();
        };
        message.client.on(Events.InteractionCreate, onModal);
        collector.on('collect', async i => {
            collector.resetTimer();
            if (i.customId === 'ce_target_' + id) {
                target = i.values[0];
                if (target === 'reactionroles') {
                    const panels = await ReactionRoles.findAll({ where: { guildId: message.guild.id, enabled: true }, order: [['createdAt', 'DESC']] });
                    if (!panels.length) return i.update({ components: [info('Setup Required', 'There are no active reaction-role panels in this server yet. Create one with `/reactionroles setup`, then reopen crembed.')] });
                    if (panels.length > 1) {
                        const panelMenu = new StringSelectMenuBuilder().setCustomId('ce_rrpanel_' + id).setPlaceholder('Choose a reaction-role panel').addOptions(panels.slice(0, 25).map((panel, index) => new StringSelectMenuOptionBuilder().setLabel(`Panel ${index + 1} · ${String(panel.embedTitle || 'Reaction Roles').slice(0, 70)}`.slice(0, 100)).setDescription(`Channel: #${message.guild.channels.cache.get(panel.channelId)?.name || panel.channelId}`.slice(0, 100)).setValue(String(panel.id))));
                        return i.update({ components: [info('Choose Reaction-Role Panel', 'Select which existing reaction-role message you want to customize.'), new ActionRowBuilder().addComponents(panelMenu)] });
                    }
                    selectedReactionRoleConfig = panels[0];
                }
                data = await loadData(message.guild, target, selectedReactionRoleConfig);
                if (!data) return i.update({ components: [info('Setup Required', 'Configure this feature first, then reopen crembed.')] });
                await refresh(); return i.deferUpdate();
            }
            if (i.customId === 'ce_theme_pick_' + id) {
                const theme = EMBED_THEMES[i.values[0]];
                if (!theme) return i.reply({ content: 'That theme is unavailable.', ephemeral: true });
                const entitlement = await getGuildEntitlement(message.guild.id);
                if (!canUseEmbedTheme(theme, entitlement)) {
                    return i.reply({ content: 'That theme requires **' + theme.requirement + '**. You can preview its details, but this server does not currently have that entitlement.', ephemeral: true });
                }
                data.themeKey = i.values[0];
                data.color = theme.color;
                await i.deferUpdate();
                return refresh();
            }
            if (i.customId === 'ce_rrpanel_' + id) {
                selectedReactionRoleConfig = await ReactionRoles.findOne({ where: { id: Number(i.values[0]), guildId: message.guild.id, enabled: true } });
                if (!selectedReactionRoleConfig) return i.reply({ content: 'That reaction-role panel could not be found.', ephemeral: true });
                data = await loadData(message.guild, 'reactionroles', selectedReactionRoleConfig);
                await i.deferUpdate(); return refresh();
            }
            if (!target || !data) return i.reply({ content: 'Choose a message type first.', ephemeral: true });
            const key = i.customId.slice(3, -id.length - 1);
            if (key === 'content') return i.showModal(makeModal(modalPrefix + 'content', 'Edit Message Text', [
                { id: 'title', label: 'Title', value: data.title, max: 256 },
                { id: 'description', label: 'Description / Message', value: data.description, paragraph: true, max: 3500 },
                ...(target === 'ticket' ? [{ id: 'placeholder', label: 'Dropdown placeholder', value: data.placeholder, max: 150 }] : [])
            ]));
            if (key === 'themes') {
                const entitlement = await getGuildEntitlement(message.guild.id);
                const options = Object.entries(EMBED_THEMES).map(([value, theme]) => {
                    const unlocked = canUseEmbedTheme(theme, entitlement);
                    return new StringSelectMenuOptionBuilder()
                        .setLabel(theme.label + (unlocked ? '' : ' · Locked'))
                        .setDescription((unlocked ? 'Unlocked' : 'Requires ' + theme.requirement) + ' — ' + theme.description)
                        .setValue(value)
                        .setDefault(data.themeKey === value);
                });
                const menu = new StringSelectMenuBuilder()
                    .setCustomId('ce_theme_pick_' + id)
                    .setPlaceholder('Select an embed theme')
                    .addOptions(options);
                return i.update({
                    components: [info('Embed Themes', 'Choose a theme to update the accent color in your preview. Locked themes show their requirement and cannot be applied without the matching entitlement.'), new ActionRowBuilder().addComponents(menu), ...controls(id, target)],
                    flags: MessageFlags.IsComponentsV2
                });
            }
            if (key === 'style') return i.showModal(makeModal(modalPrefix + 'style', 'Edit Accent Color', [{ id: 'color', label: 'Hex color or none', value: data.color == null ? 'none' : '#' + Number(data.color).toString(16).padStart(6, '0'), max: 7 }]));
            if (key === 'images') return i.showModal(makeModal(modalPrefix + 'images', 'Edit Images', [{ id: 'thumbnail', label: 'Thumbnail URL', value: data.thumbnail, max: 400 }, ...(target === 'reactionroles' ? [] : [{ id: 'image', label: 'Main image URL', value: data.image, max: 400 }])]));
            if (key === 'categories') {
                if (!data.categories.length) return i.reply({ content: 'No ticket categories yet. Use ticket addcategory first.', ephemeral: true });
                const menu = new StringSelectMenuBuilder().setCustomId('ce_catpick_' + id).setPlaceholder('Choose a category to edit').addOptions(data.categories.slice(0, 25).map(c => new StringSelectMenuOptionBuilder().setLabel(String(c.name).slice(0, 25)).setValue(String(c.id)).setDescription('Order: ' + c.sortOrder)));
                return i.update({ components: [info('Edit Category Dropdown', 'Choose a category. Claim, Close, Reopen, and Delete ticket buttons are not changed.'), new ActionRowBuilder().addComponents(menu), ...controls(id, target)] });
            }
            if (key === 'save') return i.showModal(makeModal(modalPrefix + 'save', 'Save Template', [{ id: 'templateName', label: 'Template name', max: 80 }]));
            if (key === 'export') {
                const file = new AttachmentBuilder(Buffer.from(JSON.stringify(templateObject(target, data), null, 2), 'utf8'), { name: 'kona-' + target + '-template.json' });
                return i.reply({ content: 'Your JSON template is ready to keep or share.', files: [file], ephemeral: true });
            }
            if (key === 'import') return i.showModal(makeModal(modalPrefix + 'import', 'Import JSON Template', [{ id: 'templateJson', label: 'Paste exported JSON', paragraph: true, max: 4000 }]));
            if (key === 'apply') {
                const saved = await EmbedTemplate.findAll({ where: { guildId: message.guild.id, target }, order: [['name', 'ASC']] });
                if (!saved.length) return i.reply({ content: 'No saved templates for this message type yet.', ephemeral: true });
                const menu = new StringSelectMenuBuilder().setCustomId('ce_saved_' + id).setPlaceholder('Choose a saved template').addOptions(saved.slice(0, 25).map(t => new StringSelectMenuOptionBuilder().setLabel(t.name.slice(0, 100)).setValue(String(t.id))));
                return i.update({ components: [info('Load Saved Template', 'Choose a template to load into the preview. It will not publish until Apply Changes.'), new ActionRowBuilder().addComponents(menu), ...controls(id, target)] });
            }
            if (key === 'manage') {
                const saved = await EmbedTemplate.findAll({ where: { guildId: message.guild.id, target }, order: [['name', 'ASC']] });
                if (!saved.length) return i.reply({ content: 'No saved templates for this message type yet.', ephemeral: true });
                const menu = new StringSelectMenuBuilder().setCustomId('ce_managepick_' + id).setPlaceholder('Choose a template to manage').addOptions(saved.slice(0, 25).map(t => new StringSelectMenuOptionBuilder().setLabel(t.name.slice(0, 100)).setValue(String(t.id))));
                return i.update({ components: [info('Manage Saved Templates', 'Select a saved template. You can rename it, duplicate it, or delete it. Deletion requires a second confirmation.'), new ActionRowBuilder().addComponents(menu), ...controls(id, target)] });
            }
            if (i.customId === 'ce_managepick_' + id) {
                const saved = await EmbedTemplate.findOne({ where: { id: Number(i.values[0]), guildId: message.guild.id, target } });
                if (!saved) return i.reply({ content: 'Saved template not found.', ephemeral: true });
                selectedSavedTemplateId = saved.id;
                const actions = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('ce_rename_' + id).setLabel('Rename').setStyle(ButtonStyle.Primary),
                    new ButtonBuilder().setCustomId('ce_duplicate_' + id).setLabel('Duplicate').setStyle(ButtonStyle.Secondary),
                    new ButtonBuilder().setCustomId('ce_delete_' + id).setLabel('Delete').setStyle(ButtonStyle.Danger),
                    new ButtonBuilder().setCustomId('ce_backmanage_' + id).setLabel('Back').setStyle(ButtonStyle.Secondary)
                );
                return i.update({ components: [info('Template: ' + saved.name, 'Choose an action. The original template remains unchanged unless you explicitly confirm deletion.'), actions, ...controls(id, target)] });
            }
            if (key === 'rename') {
                const selected = await EmbedTemplate.findOne({ where: { id: selectedSavedTemplateId, guildId: message.guild.id, target } });
                if (!selected) return i.reply({ content: 'Select a saved template first.', ephemeral: true });
                return i.showModal(makeModal(modalPrefix + 'rename', 'Rename Saved Template', [{ id: 'templateName', label: 'New template name', value: selected.name, max: 80 }]));
            }
            if (key === 'duplicate') {
                const selected = await EmbedTemplate.findOne({ where: { id: selectedSavedTemplateId, guildId: message.guild.id, target } });
                if (!selected) return i.reply({ content: 'Select a saved template first.', ephemeral: true });
                const limits = await getGuildPremiumLimits(message.guild.id);
                const count = await EmbedTemplate.count({ where: { guildId: message.guild.id } });
                if (count >= limits.savedEmbedTemplates) return i.reply({ content: 'This server has reached its saved-template limit (' + count + '/' + limits.savedEmbedTemplates + ').', ephemeral: true });
                let baseName = selected.name + ' Copy';
                let name = baseName;
                let suffix = 2;
                while (await EmbedTemplate.findOne({ where: { guildId: message.guild.id, target, name } })) name = (baseName.slice(0, 72) + ' ' + suffix++);
                await EmbedTemplate.create({ guildId: message.guild.id, name, target, templateData: selected.templateData });
                return i.reply({ content: 'Created **' + name + '**. Your original template was kept.', ephemeral: true });
            }
            if (key === 'delete') {
                const selected = await EmbedTemplate.findOne({ where: { id: selectedSavedTemplateId, guildId: message.guild.id, target } });
                if (!selected) return i.reply({ content: 'Select a saved template first.', ephemeral: true });
                const confirm = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('ce_confirmdelete_' + id).setLabel('Confirm Delete').setStyle(ButtonStyle.Danger),
                    new ButtonBuilder().setCustomId('ce_backmanage_' + id).setLabel('Keep Template').setStyle(ButtonStyle.Secondary)
                );
                return i.update({ components: [info('Confirm Deletion', 'Delete **' + selected.name + '**? This cannot be undone. No other saved templates will be affected.'), confirm] });
            }
            if (key === 'confirmdelete') {
                const selected = await EmbedTemplate.findOne({ where: { id: selectedSavedTemplateId, guildId: message.guild.id, target } });
                if (!selected) return i.reply({ content: 'That template no longer exists.', ephemeral: true });
                const name = selected.name;
                await selected.destroy();
                selectedSavedTemplateId = null;
                return i.update({ components: [info('Template Deleted', '**' + name + '** was deleted. Other templates were not changed.'), ...controls(id, target)] });
            }
            if (key === 'backmanage') {
                const saved = await EmbedTemplate.findAll({ where: { guildId: message.guild.id, target }, order: [['name', 'ASC']] });
                if (!saved.length) return i.update({ components: [info('No Saved Templates', 'There are no saved templates for this message type.'), ...controls(id, target)] });
                const menu = new StringSelectMenuBuilder().setCustomId('ce_managepick_' + id).setPlaceholder('Choose a template to manage').addOptions(saved.slice(0, 25).map(t => new StringSelectMenuOptionBuilder().setLabel(t.name.slice(0, 100)).setValue(String(t.id))));
                return i.update({ components: [info('Manage Saved Templates', 'Select a saved template to rename, duplicate, or delete.'), new ActionRowBuilder().addComponents(menu), ...controls(id, target)] });
            }
            if (i.customId === 'ce_catpick_' + id) {
                const cat = data.categories.find(c => String(c.id) === i.values[0]);
                if (!cat) return i.reply({ content: 'Category not found.', ephemeral: true });
                return i.showModal(makeModal(modalPrefix + 'category', 'Edit Ticket Category', [
                    { id: 'categoryId', label: 'Category record ID', value: cat.id, max: 20 },
                    { id: 'categoryName', label: 'Dropdown label', value: cat.name, max: 50 },
                    { id: 'categoryEmoji', label: 'Emoji (Unicode or custom emoji syntax)', value: cat.emoji, max: 100 },
                    { id: 'categoryDescription', label: 'Dropdown description', value: cat.description, max: 100 },
                    { id: 'categoryOrder', label: 'Display order (lower first)', value: cat.sortOrder, max: 10 }
                ]));
            }
            if (i.customId === 'ce_saved_' + id) {
                const saved = await EmbedTemplate.findOne({ where: { id: Number(i.values[0]), guildId: message.guild.id, target } });
                if (!saved) return i.reply({ content: 'Saved template not found.', ephemeral: true });
                try { data = JSON.parse(saved.templateData).data; await i.deferUpdate(); return refresh(); }
                catch { return i.reply({ content: 'That saved template is invalid.', ephemeral: true }); }
            }
            if (key === 'publish') {
                if (target !== 'ticket' && target !== 'reactionroles' && !(await TYPES[target].model.findOne({ where: { guildId: message.guild.id } }))?.channelId) return i.reply({ content: 'Set up the message channel first using the existing setup command.', ephemeral: true });
                try { await persist(message.guild, target, data); }
                catch (error) { return i.reply({ content: 'Could not apply the design: ' + error.message, ephemeral: true }); }
                await i.update({ components: [info('Changes Applied', 'Your ' + TYPES[target].label.toLowerCase() + ' design has been saved. Existing ticket management buttons remain unchanged.')], flags: MessageFlags.IsComponentsV2 });
                collector.stop('applied'); return;
            }
            if (key === 'cancel') { await i.update({ components: [info('Cancelled', 'No preview changes were applied.')], flags: MessageFlags.IsComponentsV2 }); collector.stop('cancelled'); }
        });
        collector.on('end', () => message.client.removeListener(Events.InteractionCreate, onModal));
    }
};
