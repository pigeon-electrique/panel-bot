const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const storage = require('../utils/storage');
const { buildRecruitmentEmbed, createRecruitmentChannel } = require('../utils/recruitmentHandler');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('recrutement')
    .setDescription('Publie le message de recrutement.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction) {
    const config = storage.getGuildConfig(interaction.guildId);
    if (!config) {
      await interaction.reply({
        content: 'Le système de recrutement n\'est pas encore configuré. Utilise `/rsetup` avant.',
        ephemeral: true,
      });
      return;
    }

    const embed = buildRecruitmentEmbed(interaction.guild.name);
    const button = new ButtonBuilder()
      .setLabel('Recrutement')
      .setStyle(ButtonStyle.Primary)
      .setCustomId('recrutement:start')
      .setEmoji('📝');

    await interaction.reply({
      content: 'Recrutement de la Hooligan Security !',
      embeds: [embed],
      components: [new ActionRowBuilder().addComponents(button)],
    });
  },
};

