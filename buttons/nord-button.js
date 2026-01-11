const { ButtonBuilder, ButtonStyle } = require("discord.js");
const { getGuildConfig, setGuildConfig } = require('../utils/configManager');

module.exports = {
  name: "nord-button",
  order: 1,
  button: new ButtonBuilder()
    .setCustomId("nord-button")
    .setLabel("N")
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
      // Vérifier le cooldown via l'API backend
      const axios = require('axios');
      try {
        const cooldownCheck = await axios.post(`${process.env.BACKEND_URL || 'http://localhost:3001'}/api/ras/perform`, {
          userId,
          type: 'nord'
        }, {
          headers: {
            // TODO: Ajouter l'authentification si nécessaire
          }
        });

        // Envoyer le message seulement si le cooldown est passé
        const targetChannel = await client.channels.fetch(targetChannelId);
        if (!targetChannel) {
          return await interaction.reply({
            content: "❌ Salon de logs RAS non trouvé.",
            ephemeral: true
          });
        }

        await targetChannel.send(`${interaction.user} a effectué une ronde ! **Attaque en cours sur la face Nord** Merci de vous connecter au plus vite ||@everyone||`);

        await interaction.reply({
          content: `✅ Message Nord envoyé ! (Total: ${cooldownCheck.data.newCount} RAS)`,
          ephemeral: true
        });

      } catch (cooldownError) {
        if (cooldownError.response?.status === 429) {
          return await interaction.reply({
            content: `⏰ ${cooldownError.response.data.error}`,
            ephemeral: true
          });
        }
        throw cooldownError;
      }

    } catch (error) {
      console.error(error);
      await interaction.reply({
        content: "❌ Erreur lors de l'envoi du message.",
        ephemeral: true
      });
    }
  }
};
