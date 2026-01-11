const { Events } = require('discord.js');
const { initGuildConfig } = require('../utils/configManager');

module.exports = {
  name: Events.GuildCreate,
  once: false,
  execute(guild) {
    initGuildConfig(guild.id);
    console.log(`✅ Nouveau serveur détecté : ${guild.name} (${guild.id}) → configuration initialisée.`);
  },
};
