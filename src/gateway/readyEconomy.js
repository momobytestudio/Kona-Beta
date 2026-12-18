const { Events } = require('discord.js');

module.exports = {
    name: Events.ClientReady,
    async execute() {
        try {
            const { seedShop } = require('../lib/economyExtras');
            await seedShop();
            console.log('[ECONOMY] Global Kredits shop initialized.');
        } catch (error) {
            console.error('[ECONOMY] Shop initialization failed:', error.message);
        }
    }
};
