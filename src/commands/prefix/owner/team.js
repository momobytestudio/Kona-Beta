const {
    ContainerBuilder,
    TextDisplayBuilder,
    SeparatorBuilder,
    SeparatorSpacingSize,
    MessageFlags
} = require('discord.js');
const config = require('../../../config');
const { TeamMember } = require('../../../data/models');
const { invalidateTeamRoleCache } = require('../../../lib/teamAccess');

const ROLE_LABELS = {
    developer: 'Developer',
    'co-developer': 'Co-developer',
    tester: 'Tester'
};

function normalizeRole(value) {
    const role = String(value || '').toLowerCase().replace(/_/g, '-');
    if (['developer', 'dev'].includes(role)) return 'developer';
    if (['co-developer', 'codeveloper', 'co-dev'].includes(role)) return 'co-developer';
    if (['tester', 'test'].includes(role)) return 'tester';
    return null;
}

async function resolveTarget(message, value) {
    const mentioned = message.mentions.users.first();
    if (mentioned) return mentioned;
    const id = String(value || '').match(/^\d{17,20}$/)?.[0];
    if (!id) return null;
    if (id === message.client.user.id) return message.client.user;
    return message.client.users.fetch(id).catch(() => null);
}

function panel(title, body) {
    const container = new ContainerBuilder()
        .setAccentColor(0x2B2D31)
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('## Kona Team Management'))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('### ' + title))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent(body))
        .addSeparatorComponents(new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true))
        .addTextDisplayComponents(new TextDisplayBuilder().setContent('-# Owner-only team controls | MomoByte Studio'));
    return { components: [container], flags: MessageFlags.IsComponentsV2, allowedMentions: { parse: [] } };
}

function helpText() {
    return [
        '**Add a team member**',
        '**.team add developer @user**',
        '**.team add co-developer @user**',
        '**.team add tester @user**',
        '',
        '**Manage the team**',
        '**.team remove @user**',
        '**.team list**',
        '**.team info @user**',
        '',
        '-# Adding someone again with a different role updates their existing team position.'
    ].join('\n');
}

module.exports = {
    name: 'team',
    aliases: ['staffteam', 'kona-team'],
    description: 'Manage Kona developers, co-developers, and testers.',
    ownerOnly: true,

    async execute(message, args = []) {
        if (message.author.id !== config.OWNER_ID) return;
        const action = String(args[0] || 'help').toLowerCase();

        if (action === 'help') {
            return message.reply(panel('Commands', helpText()));
        }

        if (action === 'add') {
            const role = normalizeRole(args[1]);
            const target = await resolveTarget(message, args[2]);
            if (!role || !target) {
                return message.reply(panel('Invalid usage', 'Use .team add <developer|co-developer|tester> @user.'));
            }
            if (target.bot) {
                return message.reply(panel('Invalid member', 'Bot accounts cannot be added to the Kona team.'));
            }
            if (target.id === config.OWNER_ID) {
                return message.reply(panel('Protected account', 'The bot owner already has full access and cannot be assigned another team role.'));
            }

            await TeamMember.upsert({
                userId: target.id,
                username: target.username,
                role,
                assignedBy: message.author.id,
                assignedByUsername: message.author.username
            });
            invalidateTeamRoleCache(target.id);
            return message.reply(panel('Team member updated',
                '**Member:** <@' + target.id + '>\n**Position:** ' + ROLE_LABELS[role] + '\n\nTheir access is now stored in the database and applies without a restart.'
            ));
        }

        if (action === 'remove') {
            const target = await resolveTarget(message, args[1]);
            if (!target) {
                return message.reply(panel('Invalid usage', 'Use .team remove @user or provide a Discord user ID.'));
            }
            const deleted = await TeamMember.destroy({ where: { userId: target.id } });
            invalidateTeamRoleCache(target.id);
            return message.reply(panel(
                deleted ? 'Team access removed' : 'No team record found',
                deleted
                    ? 'Removed <@' + target.id + '> from the Kona team. Their elevated access has been revoked.'
                    : '<@' + target.id + '> was not listed as a Kona team member.'
            ));
        }

        if (action === 'list') {
            const members = await TeamMember.findAll({ order: [['role', 'ASC'], ['createdAt', 'ASC']], raw: true });
            const sections = ['developer', 'co-developer', 'tester'].map(role => {
                const people = members.filter(member => member.role === role);
                const lines = people.length
                    ? people.slice(0, 25).map(member => '• <@' + member.userId + '>').join('\n') +
                      (people.length > 25 ? '\n• …and ' + (people.length - 25) + ' more' : '')
                    : '• Nobody assigned';
                return '**' + ROLE_LABELS[role] + 's · ' + people.length + '**\n' + lines;
            });
            return message.reply(panel('Current team', sections.join('\n\n')));
        }

        if (action === 'info') {
            const target = await resolveTarget(message, args[1]);
            if (!target) {
                return message.reply(panel('Invalid usage', 'Use .team info @user or provide a Discord user ID.'));
            }
            const member = await TeamMember.findOne({ where: { userId: target.id }, raw: true });
            if (!member) return message.reply(panel('No team membership', '<@' + target.id + '> does not have a team position.'));
            return message.reply(panel('Team member',
                '**Member:** <@' + target.id + '>\n**Position:** ' + (ROLE_LABELS[member.role] || member.role) +
                '\n**Added by:** <@' + member.assignedBy + '>\n**Added:** <t:' + Math.floor(new Date(member.createdAt).getTime() / 1000) + ':R>'
            ));
        }

        return message.reply(panel('Unknown action', helpText()));
    }
};
