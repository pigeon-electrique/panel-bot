const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('panel')
        .setDescription('Affiche le lien vers le panel d\'administration du serveur.')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setColor(0x8b5cf6) // Violet
            .setTitle('🛠️ Panel d\'Administration')
            .setDescription(
                'Accédez au panel web pour gérer votre serveur Discord de manière avancée.\n\n' +
                'Utilisez votre compte Discord pour vous connecter et bénéficier de toutes les fonctionnalités d\'administration.'
            )
            .addFields({
                name: '🔗 Lien d\'accès',
                value: '[Ouvrir le Panel](http://137.74.40.83:3006)',
                inline: false
            })
            .setFooter({
                text: 'Panel d\'administration - Réservé aux administrateurs',
                iconURL: interaction.guild.iconURL()
            })
            .setTimestamp();

        await interaction.reply({
            embeds: [embed],
            ephemeral: false // Non éphémère comme demandé
        });
    },
};