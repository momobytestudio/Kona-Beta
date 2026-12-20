// Retained as a compatibility utility; automatic developer signatures are disabled.
const config = require('../config');

const SIGNATURES = [
  'Did you know? <@OWNER> spent hours building, testing, and debugging this command. 🥀',
  'Behind this little command: way too much debugging and one very stubborn developer.',
  'A tiny command, an unreasonable amount of work. <@OWNER> sends their regards.',
  'If this command works perfectly, pretend you did not see the bugs it took to get here.',
  '<@OWNER> would like to remind you that coffee, patience, and questionable sleep schedules built this.',
  'Fun fact: this feature survived several rounds of testing. The developer barely did.',
  'Built with patience. Debugged with suffering. Delivered by Kona.',
  'Somewhere, <@OWNER> is probably fixing something that was not broken five minutes ago.',
  'This command has seen things. Mostly console errors.',
  'Behind every smooth Kona response is a developer asking why it worked yesterday.',
  'Please appreciate the command. It has been through a lot. So has <@OWNER>.',
  'Quality assurance was conducted. Emotional damage was also conducted.',
  'This feature did not build itself. <@OWNER> can confirm. 🥀',
  'A little piece of Kona, assembled one bug fix at a time.',
  'If you enjoyed this command, thank the developer. If it breaks, no you did not.'
];

function getDeveloperSignature() {
  const ownerId = config.OWNER_ID;
  const template = SIGNATURES[Math.floor(Math.random() * SIGNATURES.length)];
  return '-# ' + template.replace(/<@OWNER>/g, '<@' + ownerId + '>');
}

async function sendDeveloperSignature(channel) {
  if (!channel || typeof channel.send !== 'function' || !config.OWNER_ID) return;
  try {
    await channel.send({
      content: getDeveloperSignature(),
      allowedMentions: { parse: [] }
    });
  } catch (error) {
    console.warn('[DEVELOPER SIGNATURE] Could not send signature:', error.message);
  }
}

module.exports = { getDeveloperSignature, sendDeveloperSignature };
