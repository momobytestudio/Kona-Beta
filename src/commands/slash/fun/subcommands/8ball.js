const {
  ContainerBuilder,
  TextDisplayBuilder,
  MessageFlags,
} = require('discord.js');

const answers = [
  'No. And honestly, what made you think that was a good idea?',
  'Absolutely not. Use your brain next time.',
  'Maybe. Even a broken clock gets lucky sometimes.',
  'Ask again when you have a better question.',
  'The answer is no. Stop embarrassing yourself.',
  'I would explain, but I doubt you would understand.',
  'Yes. Try not to mess it up.',
  'Not a chance. Be serious.',
  'The future says: get a grip.',
  'I have seen better questions from a loading screen.',
  'Probably. Don’t let that tiny bit of hope go to your head.',
  'Nope. Take the hint.',
  'Signs point to yes. Unfortunately for everyone involved.',
  'Why are you asking me? You clearly don’t want the truth.',
  'Outlook not so good. Much like this question.',
  'Sure. What could possibly go wrong? You, probably.',
  'I refuse to waste a perfectly good prediction on that.',
  'The answer is unclear, just like your decision-making.',
  'Yes, now go do something useful.',
  'No. Next question.'
];

module.exports = {
  name: '8ball',
  description: 'Ask the mean 8ball a question',
  async execute(interaction) {
    const question = interaction.options.getString('question');
    const answer = answers[Math.floor(Math.random() * answers.length)];

    const container = new ContainerBuilder()
      .setAccentColor(0x2B2D31)
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent('### 🎱 8ball')
      )
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent('**Question**\\n' + question + '\\n\\n**Answer**\\n' + answer)
      );

    return interaction.reply({
      components: [container],
      flags: MessageFlags.IsComponentsV2
    });
  },
};
