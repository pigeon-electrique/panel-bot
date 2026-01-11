const { SlashCommandBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('inactif')
        .setDescription("Envoie un embed pour déclarer son inactivité.")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async run(client, interaction) {
        const embed = new EmbedBuilder()
            .setColor('Red')
            .setTitle('**Vous êtes inactif ?**')
            .setDescription("Si vous allez être inactif les prochains jours, merci d'appuyer sur le bouton ci-dessous pour prévenir l'équipe.");

        const bouton = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId('set-inactif')
                .setLabel('Je suis inactif')
                .setStyle(ButtonStyle.Success)
        );

        await interaction.reply({ embeds: [embed], components: [bouton] });
    }
};
