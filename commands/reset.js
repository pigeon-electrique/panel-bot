const { SlashCommandBuilder, PermissionsBitField } = require('discord.js');
const { getGuildConfig, setGuildConfig } = require('../utils/configManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('resetras')
        .setDescription('Réinitialise le score RAS d\'un membre pour ce serveur.')
        .addUserOption(option =>
            option.setName('membre')
                .setDescription('Le membre dont vous voulez réinitialiser le score RAS')
                .setRequired(true)
        ),

    async run(client, interaction) {
        if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
            return await interaction.reply({ content: "❌ Seuls les administrateurs peuvent utiliser cette commande.", ephemeral: true });
        }

        const guildId = interaction.guild.id;
        const user = interaction.options.getUser('membre');

        const config = getGuildConfig(guildId);
        if (!config) {
            return await interaction.reply({ content: "⚠️ Le serveur n'est pas encore configuré. Utilisez `/setup` avant d'utiliser cette commande.", ephemeral: true });
        }
        if (!config.RasData) config.RasData = {};

        if (!(user.id in config.RasData)) {
            return await interaction.reply({ content: `ℹ️ ${user.username} n'a aucun score RAS à réinitialiser.`, ephemeral: true });
        }

        config.RasData[user.id] = 0;
        setGuildConfig(guildId, config);

        await interaction.reply(`✅ Le score RAS de ${user.username} a été réinitialisé.`);
    }
};
