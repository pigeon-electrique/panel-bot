const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const storage = require('../utils/storage');
const fs = require('fs').promises;
const path = require('path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rstats')
    .setDescription('Affiche les statistiques globales de recrutement.'),

  async execute(interaction) {
    const allTickets = storage.getAllTickets();
    const tickets = allTickets.map(({ data }) => data);

    const total = tickets.length;
    const accepted = tickets.filter(t => t.status === 'accepted').length;
    const refused = tickets.filter(t => t.status === 'refused').length;

    const userCounts = {};
    tickets.forEach(t => {
      userCounts[t.userId] = (userCounts[t.userId] || 0) + 1;
    });
    const uniqueUsers = Object.keys(userCounts).length;
    const avgPerUser = uniqueUsers > 0 ? (total / uniqueUsers).toFixed(2) : 0;

    // Pour l'âge moyen, supposons qu'il y a une question 'age'
    const ages = tickets.map(t => parseInt(t.answers.age)).filter(a => !isNaN(a));
    const avgAge = ages.length > 0 ? (ages.reduce((a, b) => a + b, 0) / ages.length).toFixed(2) : 'N/A';

    // Taille du fichier
    const filePath = path.join(__dirname, '..', 'data', 'tickets.json');
    let fileSize = 'N/A';
    try {
      const stats = await fs.stat(filePath);
      fileSize = `${(stats.size / 1024).toFixed(2)} KB`;
    } catch (err) {
      // ignore
    }

    const embed = new EmbedBuilder()
      .setColor(0x3498db)
      .setTitle('Statistiques de Recrutement')
      .addFields(
        { name: 'Nombre total de recrutements', value: total.toString(), inline: true },
        { name: 'Acceptés', value: accepted.toString(), inline: true },
        { name: 'Refusés', value: refused.toString(), inline: true },
        { name: 'Âge moyen', value: avgAge, inline: true },
        { name: 'Recrutements moyens par personne', value: avgPerUser, inline: true },
        { name: 'Taille du fichier tickets.json', value: fileSize, inline: true },
      );

    await interaction.reply({ embeds: [embed], ephemeral: true });
  },
};

