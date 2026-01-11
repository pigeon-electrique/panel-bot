const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const storage = require('../utils/storage');
const questions = require('../utils/questions');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rview')
    .setDescription('Affiche le recap d\'un ticket par pseudo.')
    .addStringOption((option) =>
      option
        .setName('pseudo')
        .setDescription('Le pseudo du candidat.')
        .setRequired(true),
    ),

  async execute(interaction) {
    const pseudo = interaction.options.getString('pseudo', true);

    const allTickets = storage.getAllTickets();
    const ticketData = allTickets.find(({ data }) => data.answers.pseudo === pseudo);

    if (!ticketData) {
      await interaction.reply({ content: 'Aucun ticket trouvé pour ce pseudo.', ephemeral: true });
      return;
    }

    const ticket = ticketData.data;

    const embed = new EmbedBuilder()
      .setColor(ticket.status === 'accepted' ? 0x2ecc71 : ticket.status === 'refused' ? 0xe74c3c : 0x95a5a6)
      .setTitle(`Recap de ${pseudo}`)
      .setDescription(`Statut: ${ticket.status === 'accepted' ? 'Accepté' : ticket.status === 'refused' ? 'Refusé' : 'En attente'}`)
      .addFields(
        questions.map((question) => ({
          name: question.prompt,
          value: ticket.answers[question.storeKey] ?? '*Aucune réponse*',
          inline: false,
        })),
      );

    if (ticket.joinedUsers.length > 0) {
      embed.addFields({
        name: 'Personnes ayant rejoint le ticket',
        value: ticket.joinedUsers.map(id => `<@${id}>`).join(', '),
        inline: false,
      });
    }

    if (ticket.decidedBy) {
      embed.addFields({
        name: 'Décision prise par',
        value: `<@${ticket.decidedBy}>`,
        inline: false,
      });
    }

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};

