const { SlashCommandBuilder } = require('discord.js');
const { getGuildConfig } = require('../utils/configManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rcount')
        .setDescription('Affiche le nombre total de RAS effectués par un membre.')
        .addUserOption(option =>
            option.setName('membre')
                .setDescription('Le membre dont vous voulez voir le nombre de RAS.')
                .setRequired(true)
        ),

    async run(client, interaction) {
        const guildId = interaction.guild.id;
        const member = interaction.options.getMember('membre');
        if (!member) {
            return await interaction.reply({ content: "❌ Membre introuvable.", ephemeral: true });
        }

        const config = getGuildConfig(guildId);
        if (!config) {
            return await interaction.reply({
                content: "⚠️ Le serveur n'est pas encore configuré. Utilisez `/setup` avant d'utiliser cette commande.",
                ephemeral: true
            });
        }
        const rasData = config.RasData || {};
        const count = rasData[member.id] || 0;

        await interaction.reply(`📊 **${member.user.username}** a effectué **${count}** RAS.`);
    }
};
