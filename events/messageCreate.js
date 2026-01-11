const { Events } = require('discord.js');
const { handleMessageResponse } = require('../utils/recruitmentHandler');
const analyticsManager = require('../utils/analyticsManager');

module.exports = {
  name: Events.MessageCreate,
  once: false,
  async execute(message, client) {
    // Ignorer les bots et les DMs
    if (message.author.bot || !message.guildId) return;

    // Enregistrer le message dans les stats
    try {
      analyticsManager.recordMessage(message.author.id, message.guildId);
    } catch (error) {
      console.error('Erreur analytics message:', error.message);
    }

    // Gérer les réponses aux questions de recrutement
    if (client.activeTickets) {
      await handleMessageResponse(client, message);
    }
  },
};

