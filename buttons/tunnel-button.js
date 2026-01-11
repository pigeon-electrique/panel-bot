const { ButtonBuilder, ButtonStyle } = require("discord.js");
const { getGuildConfig, setGuildConfig } = require('../utils/configManager');

module.exports = {
  name: "tunnel-button",
  order: 5,
  button: new ButtonBuilder()
    .setCustomId("tunnel-button")
    .setLabel("T")
    .setStyle(ButtonStyle.Danger),

  async runInteraction(client, interaction) {
    const guildId = interaction.guild.id;
    const userId = interaction.user.id;
    const config = getGuildConfig(guildId);

    const targetChannelId = config?.HistoriqueSalonId;
    if (!targetChannelId) {
      return await interaction.reply({
        content: "❌ Salon de logs RAS non configuré. Utilise `/setup` pour le définir.",
        ephemeral: true
      });
    }

    try {
      const targetChannel = await client.channels.fetch(targetChannelId);
      if (!targetChannel) {
        return await interaction.reply({
          content: "❌ Salon de logs RAS non trouvé.",
          ephemeral: true
        });
      }

      await targetChannel.send(`${interaction.user} a effectué une ronde ! **Attaque en cours en Tunnel** Merci de vous connecter au plus vite ||@everyone||`);

      await interaction.reply({
        content: "✅ Message Tunnel envoyé !",
        ephemeral: true
      });

      // Ancienne logique supprimée - maintenant gérée par l'API backend
    } catch (error) {
      console.error(error);
      await interaction.reply({
        content: "❌ Erreur lors de l'envoi du message.",
        ephemeral: true
      });
    }
  }
};
