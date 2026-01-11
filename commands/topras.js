const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { getGuildConfig } = require('../utils/configManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('topras')
        .setDescription('Affiche le top des membres ayant effectué le plus de RAS.'),

    async run(client, interaction) {
        const guildId = interaction.guild.id;
        const config = getGuildConfig(guildId);
        if (!config) {
            return await interaction.reply({
                content: "⚠️ Le serveur n'est pas encore configuré. Utilisez `/setup` avant d'utiliser cette commande.",
                ephemeral: true
            });
        }
        const rasData = config.RasData || {};

        const sorted = Object.entries(rasData)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 10);

        if (sorted.length === 0) {
            return await interaction.reply({
                content: "Aucun RAS n'a encore été effectué.",
                ephemeral: true
            });
        }

        const lines = await Promise.all(sorted.map(async ([userId, count], index) => {
            try {
                const user = await client.users.fetch(userId);
                return `**#${index + 1}** - ${user.username} : **${count}** RAS`;
            } catch {
                return `**#${index + 1}** - Inconnu : **${count}** RAS`;
            }
        }));

        const embed = new EmbedBuilder()
            .setTitle("📊 Top RAS")
            .setDescription(lines.join('\n'))
            .setColor('#b52102'); // Rouge

        await interaction.reply({ embeds: [embed] });
    }
};
