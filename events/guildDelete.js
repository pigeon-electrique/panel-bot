const { Events } = require('discord.js');
const { deleteGuildConfig } = require('../utils/configManager');
const { deleteGuild } = require('../utils/dataManager');

module.exports = {
  name: Events.GuildDelete,
  once: false,
  async execute(guild) {
    deleteGuildConfig(guild.id);
    await deleteGuild(guild.id);
    console.log(`🗑️ Serveur quitté : ${guild.name} (${guild.id}) → configuration supprimée.`);
  },
};
