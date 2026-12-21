// © Author: MomoByte Studio
// https://discord.gg/PTApUzJZtG

require('dotenv').config();

const { Client, GatewayIntentBits, Partials, Collection, REST, Routes, ActivityType } = require('discord.js');
const Dokdo = require('dokdo');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const config = require('./config');
const { loadSlashCommands, loadPrefixCommands, loadHybridCommands, reloadAllCommands } = require('./lib/commandLoader');
const { colors, printHeader, printLoading, printSuccess, printError, printInfo, printSystemReady } = require('./lib/consoleLogger');
const botLogger    = require('./lib/botLogger');
const errorLogStore = require('./lib/errorLogStore');
const { replaceMessageVariables } = require('./lib/messageVariables');
const { publishGuildPresence } = require('./lib/createEmbedConfig');
const runEmojiSync = require('./lib/emojiSync');

printHeader();

const _emitWarning = process.emitWarning;
process.emitWarning = (warning, ...args) => {
  const msg = typeof warning === 'string' ? warning : warning?.message ?? '';
  if (msg.includes('ready event has been renamed to clientReady')) return;
  return _emitWarning.call(process, warning, ...args);
};

process.on('unhandledRejection', (error) => {
  printError(`Unhandled rejection: ${error?.message ?? String(error)}`);
  errorLogStore.record(error, 'Unhandled rejection').catch(() => {});
});

process.on('uncaughtException', async (error) => {
  printError(`Uncaught exception: ${error.message}`);
  try { await errorLogStore.record(error, 'Uncaught exception'); } catch (_) {}
  process.exit(1);
});

(async () => {
  await runEmojiSync();

  global.aerox = {
    bot: { color: '#5865F2' },
    addons: {
      ai: { geminiApiKeys: null }
    },
    db: { timezone: '+00:00' }
  };

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildVoiceStates,
      GatewayIntentBits.GuildPresences,
      GatewayIntentBits.GuildMessageReactions,
      GatewayIntentBits.DirectMessages
    ],
    partials: [Partials.Channel, Partials.Message, Partials.Reaction, Partials.User]
  });

  client.commands = new Collection();
  client.prefixCommands = new Collection();

  const { initializeMusic } = require('./music');
  client.distube = initializeMusic(client);

  if (!process.env.SHELL) process.env.SHELL = '/bin/bash';

  client.dokdo = new Dokdo.Client(client, {
    prefix: config.PREFIX,
    aliases: ['dok', 'jsk'],
    owners: [config.OWNER_ID],
    secrets: [config.DISCORD_TOKEN]
  });

  client.reloadAllCommands = function () {
    try {
      return reloadAllCommands(this, __dirname);
    } catch (error) {
      return { success: false, message: 'Failed to reload commands', error: error.stack };
    }
  };

  const commandsPath  = path.join(__dirname, 'commands/slash');
  const pCommandsPath = path.join(__dirname, 'commands/prefix');
  const hybridPath    = path.join(__dirname, 'hybrid');

  loadSlashCommands(client, commandsPath);
  loadPrefixCommands(client, pCommandsPath);
  loadHybridCommands(client, hybridPath);

  printLoading('Event handlers');
  const eventsPath = path.join(__dirname, 'gateway');
  let loadedEvents = 0;

  if (fs.existsSync(eventsPath)) {
    const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));
    for (const file of eventFiles) {
      const filePath = path.join(eventsPath, file);
      const event = require(filePath);
      if ('name' in event && 'execute' in event) {
        client.on(event.name, (...args) => event.execute(...args, client));
        loadedEvents++;
      }
    }

    const eventSubdirs = ['logging', 'antinuke', 'automod'];
    const subdirsLoaded = [];
    for (const subdir of eventSubdirs) {
      const subdirPath = path.join(eventsPath, subdir);
      if (!fs.existsSync(subdirPath)) continue;
      const files = fs.readdirSync(subdirPath).filter(f => f.endsWith('.js'));
      for (const file of files) {
        const mod = require(path.join(subdirPath, file));
        if ('init' in mod && typeof mod.init === 'function') mod.init(client);
      }
      subdirsLoaded.push(subdir);
    }

    const standaloneInits = [
      { file: 'welcomeEvent.js', label: 'welcome' },
      { file: 'farewellEvent.js', label: 'farewell' },
      { file: 'boostEvent.js',    label: 'boost' },
      { file: 'snipeEvent.js',   label: 'snipe' }
    ];
    const standaloneLoaded = [];
    for (const { file, label } of standaloneInits) {
      const filePath = path.join(eventsPath, file);
      if (!fs.existsSync(filePath)) continue;
      const mod = require(filePath);
      if ('init' in mod && typeof mod.init === 'function') {
        mod.init(client);
        standaloneLoaded.push(label);
      }
    }

    const allModules = [...subdirsLoaded, ...standaloneLoaded].join(', ');
    printSuccess(`Event handlers ready — ${loadedEvents} events · ${allModules}`);
  } else {
    printInfo('No events directory found, skipping event loading');
  }

  printLoading('Database connection');
  const models = require('./data/models');

  const dbModules = {
    aiHistory:   require('./data/aiHistory'),
    autobump:    require('./data/autobump'),
    autopost:    require('./data/autopost'),
    commandLock: require('./data/commandLock'),
    feedback:    require('./data/feedback'),
    userStats:   require('./data/userStats'),
    vanityRoles: require('./data/vanityRoles'),
    ignoreDb:    require('./data/ignoreDb'),
    mediaDb:     require('./data/mediaDb'),
    reminders:   require('./data/reminders'),
  };

  const COMMAND_HASH_FILE = path.join(__dirname, '.command_hash');

  async function registerCommands() {
    const commands = [];
    for (const command of client.commands.values()) {
      const commandData = command.data.toJSON();
      commandData.integration_types = [0, 1];
      commandData.contexts = [0, 1, 2];
      commands.push(commandData);
    }

    const currentHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(commands))
      .digest('hex');

    let savedHash = null;
    try { savedHash = fs.readFileSync(COMMAND_HASH_FILE, 'utf8').trim(); } catch (_) {}

    if (savedHash === currentHash) {
      printInfo('Slash commands unchanged — skipping registration');
      return;
    }

    const rest = new REST({ version: '10' }).setToken(config.DISCORD_TOKEN);
    await rest.put(Routes.applicationCommands(config.CLIENT_ID), { body: commands });
    fs.writeFileSync(COMMAND_HASH_FILE, currentHash, 'utf8');
  }

  async function gracefulShutdown(signal) {
    console.log(`\n${colors.YELLOW}⚠${colors.RESET}  Received ${signal}, shutting down gracefully...`);
    client.destroy();
    try { await models.sequelize.close(); } catch (_) {}
    process.exit(0);
  }

  process.on('SIGINT',  () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

  client.on('error', (error) => {
    printError(`Discord client error: ${error.message}`);
    botLogger.logError(error, 'Discord client error', client).catch(() => {});
  });

  client.once('clientReady', async () => {
    printSuccess(`Authentication successful → ${colors.PURPLE}${client.user.tag}${colors.RESET}`);

    botLogger.init(client);

    const presenceTemplate = '{users} users in {servers} servers!';
    const updateBotPresence = () => {
      if (!client.user) return;
      const activityName = replaceMessageVariables(presenceTemplate, { client }).slice(0, 128);
      client.user.setPresence({
        status: 'online',
        activities: [{ name: activityName, type: ActivityType.Listening }]
      });
    };

    updateBotPresence();
    const presenceRefresh = setInterval(updateBotPresence, 60 * 1000);
    presenceRefresh.unref?.();

    printLoading('Synchronizing slash commands');
    try {
      await registerCommands();
      printSuccess(`Command synchronization complete (${client.commands.size} commands)`);
    } catch (error) {
      printError(`Failed to register commands: ${error.message}`);
      errorLogStore.record(error, 'Slash command registration').catch(() => {});
    }

    printInfo(`Connected to ${client.guilds.cache.size} guilds`);
    const syncCreateEmbedPresence = () => publishGuildPresence(client);
    await syncCreateEmbedPresence();
    const createEmbedPresenceRefresh = setInterval(syncCreateEmbedPresence, 60 * 1000);
    createEmbedPresenceRefresh.unref?.();
    client.on('guildCreate', syncCreateEmbedPresence);
    client.on('guildDelete', syncCreateEmbedPresence);

    try {
      const { checkGiveaways } = require('./lib/giveawayUtils');
      setInterval(() => { checkGiveaways(client); }, 10000);

      const { startBackgroundRefresh: startAnimalRefresh } = require('./lib/animalApi');
      startAnimalRefresh();

      const { startBackgroundRefresh } = require('./lib/pfpApi');
      startBackgroundRefresh();
    } catch (error) {
      printError('Failed to initialize database-dependent systems: ' + error.message);
    }

    printSystemReady();
  });

  try {
    await Promise.all([
      models.dbReady,
      ...Object.values(dbModules).map(m => m.dbReady)
    ]);
    printSuccess('Database initialized and all tables synced');
  } catch (err) {
    printError('Database initialization failed: ' + err.message);
    errorLogStore.record(err, 'Database initialization').catch(() => {});
    process.exit(1);
  }

  printLoading('Discord authentication');
  const discordToken = config.DISCORD_TOKEN;
  const tokenParts = typeof discordToken === 'string' ? discordToken.split('.') : [];
  printInfo(`Token diagnostics: env=${Boolean(process.env.DISCORD_TOKEN)}, config=${Boolean(discordToken)}, legacy=${Boolean(config.BOT_TOKEN)}, same=${config.BOT_TOKEN === discordToken}, length=${typeof discordToken === 'string' ? discordToken.length : 0}, whitespace=${typeof discordToken === 'string' && /\s/.test(discordToken)}, botPrefix=${typeof discordToken === 'string' && discordToken.startsWith('Bot ')}, segments=${tokenParts.length}`);
  try {
    await client.login(discordToken);
  } catch (error) {
    printError(`Startup failed: ${error.message}`);
    errorLogStore.record(error, 'Discord login').catch(() => {});
    process.exit(1);
  }
})();

/**
 * Project: Kona
 * Author: MomoByte Studio
 * Organization: MomoByte Studio
 * GitHub: https://github.com/momobytestudio
 * License: Custom
 * © 2026 MomoByte Studio. All rights reserved.
 */