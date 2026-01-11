const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
const { getGuildConfig, setGuildConfig } = require('../utils/configManager');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup')
        .setDescription('Configure les paramètres du serveur pour le bot.')
        .addChannelOption(option =>
            option
                .setName('historique')
                .setDescription('Salon où les réponses des boutons seront envoyées.')
                .setRequired(true)
                .addChannelTypes(ChannelType.GuildText)
        )
        .addChannelOption(option =>
            option
                .setName('logs')
                .setDescription('Salon pour recevoir les logs du bot.')
                .setRequired(true)
                .addChannelTypes(ChannelType.GuildText)
        )
        .addChannelOption(option =>
            option
                .setName('inactivite')
                .setDescription('Salon où seront envoyés les logs d\'inactivité')
                .setRequired(true)
                .addChannelTypes(ChannelType.GuildText)
        )
        .addChannelOption(option =>
            option
                .setName('salon_retour_inactif')
                .setDescription('Salon où sera envoyé le bouton pour repasser actif.')
                .setRequired(true)
                .addChannelTypes(ChannelType.GuildText)
)
        .addRoleOption(option =>
            option
                .setName('role_inactif')
                .setDescription('Rôle à donner aux membres inactifs.')
                .setRequired(true)
)

        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async run(client, interaction) {
        const guildId = interaction.guild.id;
        const historiqueChannel = interaction.options.getChannel('historique');
        const logChannel = interaction.options.getChannel('logs');
        const inactivityLogChannel = interaction.options.getChannel('inactivite');
        const inactiveRole = interaction.options.getRole('role_inactif');
        const retourInactifChannel = interaction.options.getChannel('salon_retour_inactif');

        const config = getGuildConfig(guildId) || {};
        config.HistoriqueSalonId = historiqueChannel.id;
        config.LogChannelId = logChannel.id;
        config.InactivityLogChannelId = inactivityLogChannel.id;
        config.InactifRoleId = inactiveRole.id;
        config.InactivityReturnChannelId = retourInactifChannel.id;
        config.PreviousRoles = config.PreviousRoles || {};
        config.RasData = config.RasData || {};
        setGuildConfig(guildId, config);

        await interaction.reply({
            content: `✅ Le salon d'historique a été configuré avec succès : <#${historiqueChannel.id}>.\n✅ Le salon d'Inactivité a été configuré avec succès : <#${inactivityLogChannel.id}>.\n✅ Le rôle d'Inactivité a été configuré avec succès : <@&${inactiveRole.id}>.\n✅ Le salon pour redevenir actif a été configuré avec succès : <#${retourInactifChannel.id}>.\n✅ Le salon de logs a été configuré avec succès : <#${logChannel.id}>.`,
            ephemeral: true,
        });
    },
};