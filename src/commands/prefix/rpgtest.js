const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    MessageFlags
} = require('discord.js');
const config = require('../../config');
const testTools = require('../../lib/rpgTest');
const { getTeamRole, canUseTestTools, isDeveloperRole } = require('../../lib/teamAccess');

const COLOR = 0x2B2D31;

function panel(title, body) {
    const container = new ContainerBuilder()
        .setAccentColor(COLOR)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona RPG Test Lab\n### ' + title))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body));

    return {
        components: [container],
        flags: MessageFlags.IsComponentsV2,
        allowedMentions: { parse: [] }
    };
}

function targetAndRest(message, args, startIndex, allowOtherTargets) {
    const mentioned = message.mentions.users.first();
    const target = allowOtherTargets ? (mentioned || message.author) : message.author;
    const rest = allowOtherTargets && mentioned
        ? args.slice(startIndex + 1)
        : args.slice(startIndex);
    return { target, rest };
}

function helpText() {
    return [
        '**Kredits**',
        '`.rpgtest kredits max [@user]` — Set wallet to the test maximum.',
        '`.rpgtest kredits reset [@user]` — Set wallet to zero.',
        '',
        '**Items & summons**',
        '`.rpgtest items` — List item IDs, including upgrade materials.',
        '`.rpgtest item give [@user] <item-id> [quantity]` — Grant gear or materials.',
        '`.rpgtest summon free [@user] [count]` — Run 1–10 free pulls.',
        '',
        '**Character & pity**',
        '`.rpgtest character set [@user] <level> [xp]` — Set level and XP.',
        '`.rpgtest pity set [@user] <0-49> [true|false]` — Set pity and optional featured guarantee.',
        '`.rpgtest pity reset [@user]` — Clear pity and featured guarantee.',
        '',
        '**Combat & reset**',
        '`.rpgtest enemy fight [@user] <name> <hp> <attack> [xp] [reward]` — Spawn and fight a custom enemy, bypassing adventure cooldown.',
        '`.rpgtest reset [@user] confirm` — Delete RPG character, inventory and quest progress.',
        '',
        '-# Approved team test tools. Testers are limited to their own account. RPG reset does not change Kredits; wallet changes are recorded in the economy ledger.'
    ].join('\n');
}

module.exports = {
    name: 'rpgtest',
    aliases: ['rpg-test', 'rpgt'],
    description: 'Kona team RPG testing controls.',
    testerOnly: true,
    async execute(message, args = []) {
        const teamRole = await getTeamRole(message.author.id);
        const isOwner = message.author.id === config.OWNER_ID;
        if (!isOwner && !canUseTestTools(teamRole)) {
            return message.reply(panel('Restricted', 'This test lab is available to approved Kona testers and developers.'));
        }
        const canTargetOthers = isOwner || isDeveloperRole(teamRole);
        if (!canTargetOthers && message.mentions.users.size) {
            return message.reply(panel('Target restricted', 'Testers can use the RPG test lab on their own account only. Developers can select other test accounts.'));
        }

        const section = String(args[0] || '').toLowerCase();
        const action = String(args[1] || '').toLowerCase();

        if (!section || section === 'help') {
            return message.reply(panel('Test Lab', helpText()));
        }

        if (section === 'items') {
            try {
                const items = await testTools.listItems();
                const lines = items.map(item =>
                    '`' + item.itemId + '` · **' + item.name + '** · ' + item.rarity + ' / ' + item.category
                );
                return message.reply(panel('RPG Item Catalog', lines.join('\n') || 'No items found.'));
            } catch (error) {
                return message.reply(panel('Catalog unavailable', error.message));
            }
        }

        if (section === 'kredits') {
            if (!['max', 'reset'].includes(action)) {
                return message.reply(panel('Usage', 'Use `.rpgtest kredits max [@user]` or `.rpgtest kredits reset [@user]`.'));
            }
            const { target } = targetAndRest(message, args, 2, canTargetOthers);
            try {
                const balance = await testTools.setKredits(target.id, message.author.id, action);
                return message.reply(panel('Test Wallet Updated',
                    '**User:** ' + target.username + '\n**Wallet:** K' + BigInt(balance).toLocaleString('en-US') +
                    '\n-# This adjustment was recorded in the economy ledger.'
                ));
            } catch (error) {
                return message.reply(panel('Kredits update failed', error.message));
            }
        }

        if (section === 'item' && action === 'give') {
            const { target, rest } = targetAndRest(message, args, 2, canTargetOthers);
            const itemId = String(rest[0] || '').toLowerCase();
            const quantity = rest[1] === undefined ? 1 : Number(rest[1]);
            if (!itemId) {
                return message.reply(panel('Usage', 'Use `.rpgtest item give [@user] <item-id> [quantity]`.'));
            }
            try {
                const result = await testTools.grantItem(target.id, itemId, quantity);
                return message.reply(panel('Item Granted',
                    '**User:** ' + target.username + '\n**Item:** ' + result.item.name +
                    '\n**Owned quantity:** ' + result.quantity
                ));
            } catch (error) {
                return message.reply(panel('Item grant failed', error.message));
            }
        }

        if (section === 'summon' && action === 'free') {
            const { target, rest } = targetAndRest(message, args, 2, canTargetOthers);
            const count = rest[0] === undefined ? 1 : Number(rest[0]);
            try {
                const result = await testTools.freeSummon(target.id, count);
                const lines = result.items.map((pull, index) =>
                    '**' + (index + 1) + '. ' + pull.item.name + '** · ' + pull.item.rarity
                );
                return message.reply(panel('Free Test Summon',
                    '**User:** ' + target.username + '\n' + lines.join('\n') +
                    '\n\n**Cost:** K0 · **Pity:** ' + result.pity + '/50' +
                    (result.guaranteedFeatured ? '\n**Featured guarantee:** Active' : '')
                ));
            } catch (error) {
                return message.reply(panel('Free summon failed', error.message));
            }
        }

        if (section === 'pity') {
            if (!['set', 'reset'].includes(action)) {
                return message.reply(panel('Usage', 'Use `.rpgtest pity set [@user] <0-49> [true|false]` or `.rpgtest pity reset [@user]`.'));
            }
            const { target, rest } = targetAndRest(message, args, 2, canTargetOthers);
            const pity = action === 'reset' ? 0 : Number(rest[0]);
            let guarantee;
            if (action === 'reset') guarantee = false;
            else if (rest[1] !== undefined) {
                if (!['true', 'false'].includes(String(rest[1]).toLowerCase())) {
                    return message.reply(panel('Invalid guarantee', 'Use `true` or `false` for the featured guarantee.'));
                }
                guarantee = String(rest[1]).toLowerCase() === 'true';
            }
            try {
                const character = await testTools.setPity(target.id, pity, guarantee);
                return message.reply(panel('Summon State Updated',
                    '**User:** ' + target.username + '\n**Pity:** ' + character.pity + '/50' +
                    '\n**Featured guarantee:** ' + (character.guaranteedFeatured ? 'Active' : 'Inactive')
                ));
            } catch (error) {
                return message.reply(panel('Pity update failed', error.message));
            }
        }

        if (section === 'character' && action === 'set') {
            const { target, rest } = targetAndRest(message, args, 2, canTargetOthers);
            const level = Number(rest[0]);
            const xp = rest[1] === undefined ? 0 : Number(rest[1]);
            try {
                const character = await testTools.setCharacter(target.id, level, xp);
                return message.reply(panel('Character Updated',
                    '**User:** ' + target.username + '\n**Level:** ' + character.level +
                    '\n**XP:** ' + character.xp + '\n**HP:** ' + character.hp + '/' + character.maxHp +
                    '\n**Attack:** ' + character.attack + '\n**Defense:** ' + character.defense
                ));
            } catch (error) {
                return message.reply(panel('Character update failed', error.message));
            }
        }

        if (section === 'enemy' && action === 'fight') {
            const { target, rest } = targetAndRest(message, args, 2, canTargetOthers);
            const name = String(rest[0] || '');
            const hp = Number(rest[1]);
            const attack = Number(rest[2]);
            const xp = rest[3] === undefined ? 0 : Number(rest[3]);
            const reward = rest[4] === undefined ? 0 : Number(rest[4]);
            try {
                const result = await testTools.fightCustomEnemy(target.id, { name, hp, attack, xp, reward });
                return message.reply(panel(result.won ? 'Custom Enemy Defeated' : 'Custom Battle · Defeat',
                    '**User:** ' + target.username + '\n**Enemy:** ' + result.enemy.name +
                    '\n**Enemy HP:** ' + result.enemy.hp + '\n**Result:** ' + (result.won ? 'Victory' : 'Defeat') +
                    '\n**XP awarded:** ' + result.xp + '\n**Kredits awarded:** K' + result.reward +
                    '\n**Character HP:** ' + result.hp + '/' + result.maxHp +
                    (result.levels ? '\n**Levels gained:** ' + result.levels : '')
                ));
            } catch (error) {
                return message.reply(panel('Custom battle failed', error.message));
            }
        }

        if (section === 'reset') {
            const { target, rest } = targetAndRest(message, args, 1, canTargetOthers);
            if (String(rest[0] || '').toLowerCase() !== 'confirm') {
                return message.reply(panel('Confirmation required',
                    'This deletes the target RPG character, inventory and quest progress. It does not change Kredits.\nUse `.rpgtest reset ' +
                    (message.mentions.users.size ? '<@' + target.id + '> ' : '') + 'confirm` to proceed.'
                ));
            }
            try {
                await testTools.resetProgress(target.id);
                return message.reply(panel('RPG Progress Reset',
                    'Character, equipment, inventory and quest progress for **' + target.username + '** have been cleared.'
                ));
            } catch (error) {
                return message.reply(panel('Reset failed', error.message));
            }
        }

        return message.reply(panel('Unknown Test Action', 'Use `.rpgtest help` to see every available test command.'));
    }
};
