// © Author: itsfizys
// https://discord.gg/aerox

/**
 * Database Models Index
 * Initializes all models and sets up associations
 */

const sequelize = require('../sequelize');
const NoPrefix = require('./NoPrefix');
const AFK = require('./AFK');
const J2CConfig = require('./J2CConfig');
const TempChannel = require('./TempChannel');
const Todo = require('./Todo');
const GuildPrefix = require('./GuildPrefix');
const Blacklist = require('./Blacklist');
const LoggingConfig = require('./LoggingConfig');
const WelcomeConfig = require('./WelcomeConfig');
const FarewellConfig = require('./FarewellConfig');
const Profile = require('./Profile');
const AutoReact = require('./AutoReact');
const AntinukeConfig = require('./AntinukeConfig');
const AntinukeWhitelist = require('./AntinukeWhitelist');
const AutomodConfig = require('./AutomodConfig');
const AutomodWhitelist = require('./AutomodWhitelist');
const GuildConfig = require('./GuildConfig');
const ModLog = require('./ModLog');
const Favorite = require('./Favorite');
const Playlist = require('./Playlist');
const PlaylistTrack = require('./PlaylistTrack');
const Giveaway = require('./Giveaway');
const GiveawayEntry = require('./GiveawayEntry');
const ReactionRoles = require('./ReactionRoles');
const TicketConfig = require('./TicketConfig');
const TicketCategory = require('./TicketCategory');
const Ticket = require('./Ticket');
const EmbedTemplate = require('./EmbedTemplate');
const KonaUpdate = require('./KonaUpdate');
const UpdateNotice = require('./UpdateNotice');
const PremiumAccount = require('./PremiumAccount');
const PremiumSource = require('./PremiumSource');
const PremiumHistory = require('./PremiumHistory');
const EconomyAccount = require('./EconomyAccount');
const EconomyLedger = require('./EconomyLedger');
const EconomyCooldown = require('./EconomyCooldown');
const StockCompany = require('./StockCompany');
const StockHolding = require('./StockHolding');
const StockPriceHistory = require('./StockPriceHistory');
const StockMarketMaker = require('./StockMarketMaker');
const EconomyItem = require('./EconomyItem');
const EconomyInventory = require('./EconomyInventory');
const EconomyAchievement = require('./EconomyAchievement');
const RPGCharacter = require('./RPGCharacter');
const RPGItem = require('./RPGItem');
const RPGInventory = require('./RPGInventory');
const RPGQuest = require('./RPGQuest');
const ErrorLog = require('./ErrorLog');
const GuildLanguage = require('./GuildLanguage');
const TeamMember = require('./TeamMember');

// Initialize all models
NoPrefix.init(sequelize);
AFK.init(sequelize);
J2CConfig.init(sequelize);
TempChannel.init(sequelize);
Todo.init(sequelize);
GuildPrefix.init(sequelize);
Blacklist.init(sequelize);
LoggingConfig.init(sequelize);
WelcomeConfig.init(sequelize);
FarewellConfig.init(sequelize);
Profile.init(sequelize);
AutoReact.init(sequelize);
AntinukeConfig.init(sequelize);
AntinukeWhitelist.init(sequelize);
AutomodConfig.init(sequelize);
AutomodWhitelist.init(sequelize);
GuildConfig.init(sequelize);
ModLog.init(sequelize);
Favorite.init(sequelize);
Playlist.init(sequelize);
PlaylistTrack.init(sequelize);
Giveaway.init(sequelize);
GiveawayEntry.init(sequelize);
TicketConfig.init(sequelize);
TicketCategory.init(sequelize);
Ticket.init(sequelize);
EmbedTemplate.init(sequelize);
PremiumAccount.init(sequelize);
PremiumSource.init(sequelize);
PremiumHistory.init(sequelize);
EconomyAccount.init(sequelize);
EconomyLedger.init(sequelize);
EconomyCooldown.init(sequelize);
StockCompany.init(sequelize);
StockHolding.init(sequelize);
StockPriceHistory.init(sequelize);
StockMarketMaker.init(sequelize);
EconomyItem.init(sequelize);
EconomyInventory.init(sequelize);
EconomyAchievement.init(sequelize);
RPGCharacter.init(sequelize);
RPGItem.init(sequelize);
RPGInventory.init(sequelize);
RPGQuest.init(sequelize);
ErrorLog.init(sequelize);
GuildLanguage.init(sequelize);
TeamMember.init(sequelize);

const models = {
    NoPrefix,
    AFK,
    J2CConfig,
    TempChannel,
    Todo,
    GuildPrefix,
    Blacklist,
    LoggingConfig,
    WelcomeConfig,
    FarewellConfig,
    Profile,
    AutoReact,
    AntinukeConfig,
    AntinukeWhitelist,
    AutomodConfig,
    AutomodWhitelist,
    GuildConfig,
    ModLog,
    Favorite,
    Playlist,
    PlaylistTrack,
    Giveaway,
    GiveawayEntry,
    ReactionRoles,
    TicketConfig,
    TicketCategory,
    Ticket,
    EmbedTemplate,
    KonaUpdate,
    UpdateNotice,
    PremiumAccount,
    PremiumSource,
    PremiumHistory,
    EconomyAccount,
    EconomyLedger,
    EconomyCooldown,
    StockCompany,
    StockHolding,
    StockPriceHistory,
    StockMarketMaker,
    EconomyItem,
    EconomyInventory,
    EconomyAchievement,
    RPGCharacter,
    RPGItem,
    RPGInventory,
    RPGQuest,
    ErrorLog,
    GuildLanguage,
    TeamMember,
    sequelize
};

Object.values(models).forEach(model => {
    if (model.associate && typeof model.associate === 'function') {
        model.associate(models);
    }
});

async function safeAddIndex(qi, table, fields, options = {}) {
    try {
        await qi.addIndex(table, fields, options);
    } catch (e) {
        const msg = e.message || '';
        if (msg.includes('already exists') || e.original?.code === '42P07' || e.original?.code === '42701') return;
        throw e;
    }
}

const dbReady = sequelize.sync()
    .then(async () => {
        const qi = sequelize.getQueryInterface();

        const ticketConfigCols = await qi.describeTable('ticket_config').catch(() => null);
        if (ticketConfigCols && !ticketConfigCols.additionalRoleIds) {
            await qi.addColumn('ticket_config', 'additionalRoleIds', {
                type: require('sequelize').DataTypes.TEXT,
                allowNull: true,
                defaultValue: '[]'
            });
        }
        if (ticketConfigCols && !ticketConfigCols.panelMessageId) {
            await qi.addColumn('ticket_config', 'panelMessageId', {
                type: require('sequelize').DataTypes.STRING,
                allowNull: true
            });
        }
        if (ticketConfigCols && !ticketConfigCols.panelPlaceholder) {
            await qi.addColumn('ticket_config', 'panelPlaceholder', {
                type: require('sequelize').DataTypes.STRING,
                allowNull: true,
                defaultValue: 'Select a category to create a ticket...'
            });
        }
        const ticketCategoryCols = await qi.describeTable('ticket_categories').catch(() => null);
        if (ticketCategoryCols && !ticketCategoryCols.sortOrder) {
            await qi.addColumn('ticket_categories', 'sortOrder', {
                type: require('sequelize').DataTypes.INTEGER,
                allowNull: true
            });
        }

        await Promise.all([
            safeAddIndex(qi, 'giveaways',       ['ended', 'endTime'],          { name: 'giveaways_ended_endtime' }),
            safeAddIndex(qi, 'giveaways',       ['guildId'],                   { name: 'giveaways_guild_id' }),
            safeAddIndex(qi, 'giveaway_entries',['giveawayId'],                { name: 'giveaway_entries_giveaway_id' }),
            safeAddIndex(qi, 'giveaway_entries',['giveawayId', 'userId'],      { name: 'giveaway_entries_giveaway_user', unique: true }),
            safeAddIndex(qi, 'auto_react',      ['guildId'],                   { name: 'auto_react_guild_id' }),
            safeAddIndex(qi, 'ticket_categories',['guildId'],                  { name: 'ticket_categories_guild_id' }),
            safeAddIndex(qi, 'ticket_categories',['guildId', 'categoryName'],  { name: 'ticket_categories_guild_category' }),
        ]);

        return true;
    })
    .catch((err) => {
        console.error('Database sync error:', err.message);
        throw err;
    });

models.dbReady = dbReady;

module.exports = models;

/*
: ! Aegis !
    + Discord: itsfizys
    + Portfolio: https://itsfiizys.com
    + Community: https://discord.gg/8wfT8SfB5Z  (Melon )
    + for any queries reach out Community or DM me.
*/

/**
 * Project: Melon
 * Author: itsfizys (Aegis)
 * Organization: AeroX Development
 * GitHub: https://github.com/itsfizys
 * License: Custom
 * © 2026 AeroX Development. All rights reserved.
 */
