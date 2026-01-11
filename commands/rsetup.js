const { SlashCommandBuilder, ChannelType, PermissionFlagsBits } = require('discord.js');
const storage = require('../utils/storage');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rsetup')
    .setDescription('Configure le système de recrutement.')
    .addChannelOption((option) =>
      option
        .setName('salon_annonces')
        .setDescription('Salon où les décisions seront annoncées.')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true),
    )
    .addChannelOption((option) =>
      option
        .setName('categorie_tickets')
        .setDescription('Catégorie où seront créés les salons de candidature.')
        .addChannelTypes(ChannelType.GuildCategory)
        .setRequired(true),
    )
    .addChannelOption((option) =>
      option
        .setName('categorie_staff')
        .setDescription('Catégorie où seront créés les salons staff.')
        .addChannelTypes(ChannelType.GuildCategory)
        .setRequired(true),
    )
    .addChannelOption((option) =>
      option
        .setName('salon_notifications')
        .setDescription('Salon où seront envoyées les notifications de nouveaux tickets.')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(true),
    )
    .addRoleOption((option) =>
      option
        .setName('role_staff')
        .setDescription('Rôle staff autorisé à gérer les candidatures.')
        .setRequired(true),
    )
    .addRoleOption((option) =>
      option
        .setName('role_recruteur')
        .setDescription('Rôle recruteur pour les notifications.')
        .setRequired(true),
    )
    .addRoleOption((option) =>
      option
        .setName('role_auto_1')
        .setDescription('Rôle attribué automatiquement en cas d\'acceptation.')
        .setRequired(false),
    )
    .addRoleOption((option) =>
      option
        .setName('role_auto_2')
        .setDescription('Second rôle attribué lors de l\'acceptation (optionnel).')
        .setRequired(false),
    )
    .addRoleOption((option) =>
      option
        .setName('role_auto_3')
        .setDescription('Troisième rôle attribué lors de l\'acceptation (optionnel).')
        .setRequired(false),
    )
    .addRoleOption((option) =>
      option
        .setName('role_remove')
        .setDescription('Rôle à retirer automatiquement en cas d\'acceptation.')
        .setRequired(false),
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    if (!interaction.memberPermissions.has(PermissionFlagsBits.Administrator)) {
      await interaction.reply({
        content: "Tu dois être administrateur pour modifier cette configuration.",
        ephemeral: true,
      });
      return;
    }

    const announceChannel = interaction.options.getChannel('salon_annonces', true, [ChannelType.GuildText]);
    const ticketsCategory = interaction.options.getChannel('categorie_tickets', true, [ChannelType.GuildCategory]);
    const staffCategory = interaction.options.getChannel('categorie_staff', true, [ChannelType.GuildCategory]);
    const notificationsChannel = interaction.options.getChannel('salon_notifications', true, [ChannelType.GuildText]);
    const staffRole = interaction.options.getRole('role_staff', true);
    const recruiterRole = interaction.options.getRole('role_recruteur', true);
    const removeRole = interaction.options.getRole('role_remove');
    const autoRoles = [
      interaction.options.getRole('role_auto_1'),
      interaction.options.getRole('role_auto_2'),
      interaction.options.getRole('role_auto_3'),
    ]
      .filter(Boolean)
      .map((role) => role.id);

    const newConfig = {
      announceChannelId: announceChannel.id,
      ticketsCategoryId: ticketsCategory.id,
      staffCategoryId: staffCategory.id,
      notificationsChannelId: notificationsChannel.id,
      staffRoleId: staffRole.id,
      recruiterRoleId: recruiterRole.id,
      removeRoleId: removeRole?.id || null,
      autoRoleIds: autoRoles,
    };

    await storage.setGuildConfig(interaction.guildId, newConfig);

    await interaction.reply({
      content: 'Configuration mise à jour avec succès ✅',
      ephemeral: true,
    });
  },
};

