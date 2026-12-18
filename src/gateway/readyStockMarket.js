const { Events } = require('discord.js');

module.exports = {
    name: Events.ClientReady,
    async execute(_readyClient, client) {
        try {
            const { initializeMarket } = require('../lib/stockMarket');
            await initializeMarket();
            console.log('[STOCK MARKET] Global exchange initialized; hourly price updates scheduled.');
        } catch (error) {
            console.error('[STOCK MARKET] Initialization failed:', error.message);
        }
    }
};
