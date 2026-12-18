const { Events } = require('discord.js');

module.exports = {
    name: Events.ClientReady,
    async execute() {
        try {
            const { seedShop } = require('../lib/economyExtras');
            const { seed: seedRPG } = require('../lib/rpg');
            await seedShop();
            await seedRPG();
            console.log('[ECONOMY] Global Kredits shop and RPG item catalog initialized.');
        } catch (error) {
            console.error('[ECONOMY] Shop initialization failed:', error.message);
        }
    }
};
