const { Events } = require('discord.js');
const storage = require('../utils/storage');
const { initGuild } = require('../utils/dataManager');
const { initGuildConfig } = require('../utils/configManager');
const analyticsManager = require('../utils/analyticsManager');

// Map pour stocker les tickets actifs de recrutement (sera partagée via client)
const activeTickets = new Map();

module.exports = {
  name: Events.ClientReady,
  once: true,
  async execute(client) {
    console.log(`✅ Bot connecté en tant que ${client.user.tag}`);
    console.log(`📊 Présent sur ${client.guilds.cache.size} serveur(s)`);

    // Initialiser le storage de recrutement
    try {
      await storage.init();
      console.log('✅ Storage de recrutement initialisé');
    } catch (error) {
      console.error('❌ Erreur initialisation storage:', error);
    }

    // Initialiser les données pour chaque serveur
    for (const guild of client.guilds.cache.values()) {
      try {
        await initGuild(guild.id);
        initGuildConfig(guild.id);
        
        // Enregistrer le nombre initial de membres
        const memberCount = guild.memberCount || 0;
        analyticsManager.recordMembers(memberCount, guild.id);
      } catch (error) {
        console.error(`Erreur initialisation guild ${guild.id}:`, error);
      }
    }

    // Restaurer les tickets actifs de recrutement
    try {
      const storedTickets = storage.getAllTickets();
      for (const { channelId, data } of storedTickets) {
        try {
          const channel = await client.channels.fetch(channelId).catch(() => null);
          if (!channel) {
            await storage.deleteTicket(channelId);
            continue;
          }
          activeTickets.set(channelId, data);
        } catch (error) {
          await storage.deleteTicket(channelId).catch(() => null);
        }
      }
      console.log(`✅ ${activeTickets.size} ticket(s) de recrutement restauré(s)`);
    } catch (error) {
      console.error('Erreur restauration tickets:', error);
    }

    // Exporter activeTickets pour utilisation dans d'autres fichiers
    client.activeTickets = activeTickets;

    // Mettre à jour le nombre de membres toutes les 2 heures
    setInterval(() => {
      for (const guild of client.guilds.cache.values()) {
        try {
          const memberCount = guild.memberCount || 0;
          analyticsManager.recordMembers(memberCount, guild.id);
        } catch (error) {
          console.error(`Erreur update membres ${guild.id}:`, error.message);
        }
      }
    }, 2 * 60 * 60 * 1000); // 2 heures
  },
};

