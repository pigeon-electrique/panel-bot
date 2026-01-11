const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  EmbedBuilder,
  PermissionFlagsBits,
} = require('discord.js');
const storage = require('./storage');
const questions = require('./questions');
const hiddenWords = require('./hiddenWords');

function getRandomHiddenWord() {
  return hiddenWords[Math.floor(Math.random() * hiddenWords.length)];
}

function buildRecruitmentEmbed(guildName) {
  return new EmbedBuilder()
    .setColor(0x9b59b6)
    .setTitle('Recrutement de la Hooligan Security !')
    .setDescription(
      [
        'Comment être recruter chez la Hooligan Security ?\n',
        'Rien de plus simple que de cliquer sur le button se situant juste en bas de ce message.\n',
        'Cordialement la Hooligan Security',
      ].join('\n'),
    )
    .setFooter({
      text: `${guildName ?? 'Hooligan Security'} • ${new Intl.DateTimeFormat('fr-FR', {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(new Date())}`
    });
}

function buildTicketIntroEmbed(user, hiddenWord) {
  return new EmbedBuilder()
    .setColor(0x2ecc71)
    .setTitle('Ticket Ouvert /\\ Merci de bien lire le text ci-dessous')
    .setDescription(
      [
        `👋 Bienvenue <@${user.id}> sur ton ticket de recrutement pour la ☀️ Hooligan Security ☀️ !`,
        '',
        '🔥 La Hooligan Security est une faction Paladium née de la fusion entre :',
        '• La NoName (créée en V9 par Rockingchar)',
        '• La Notsobad (crée en V8.5 par Deuxaf et Hugolebru)',
        '• La Hooligan Security (crée en V11 par ELSifuu et Guigou76)',
        '',
        '🛠️ Qui sommes-nous ?',
        `Nous sommes avant tout une faction de farmeurs 🛠️ qui cherche (mot caché : ${hiddenWord})`,
        'à se diversifier dans le PvP ⚔️ en affrontant des Boss, en participant aux',
        'KOTH, et en dominant les événements ! Notre objectif est clair : progresser',
        'ensemble et atteindre les sommets 🚀.',
        '',
        '🔥 Alors, prêt à nous rejoindre ?',
        "On espère que cette présentation t'a convaincu et que notre faction te plaira ! 🔥",
        'Remplis le formulaire et bonne chance ! 🍀',
        '',
      ].join('\n'),
    )
    .setFooter({ text: 'Cordialement la Hooligan Security' });
}

function buildPreparationEmbed(botUser, applicant) {
  return new EmbedBuilder()
    .setColor(0x1abc9c)
    .setTitle(`Génération des questions pour ${applicant.username}`)
    .setDescription("Il est très imporante de lire le text au dessus !")
    .setThumbnail(botUser.displayAvatarURL({ extension: 'png', size: 256 }));
}

function buildQuestionEmbed(question) {
  return new EmbedBuilder()
    .setColor(0x5865f2)
    .setTitle(question.title)
    .setDescription(question.prompt);
}

function buildSummaryEmbed(ticket) {
  return new EmbedBuilder()
    .setColor(0x2ecc71)
    .setTitle('Réponses enregistrées')
    .setDescription(
      [
        'Vos réponses ont bien été enregistrées et transmises.',
        '',
        "Merci de d'attendre notre retour.",
        `Pour info le mot à trouver étais : **${ticket.hiddenWord}**`,
      ].join('\n'),
    );
}

function buildStaffEmbed(guild, ticket, member) {
  const embed = new EmbedBuilder()
    .setColor(0x9b59b6)
    .setTitle(`Informations de recrutement pour ${ticket.answers.pseudo ?? member?.user.username ?? ticket.userId}`)
    .setThumbnail(`https://mc-heads.net/avatar/${encodeURIComponent(ticket.answers.pseudo ?? member?.user.username ?? 'Steve')}/128`)
    .addFields(
      questions.map((question) => ({
        name: question.prompt,
        value: ticket.answers[question.storeKey] ?? '*Aucune réponse*',
      })),
    )
    .setFooter({ text: guild.name });

  embed.addFields({
    name: 'Mot caché',
    value: ticket.hiddenWord,
  });

  return embed;
}

function buildNotificationEmbed(config, ticket, user) {
  return new EmbedBuilder()
    .setColor(0xffa500)
    .setTitle('Nouvelle Candidature')
    .setDescription(
      [
        `<@${user.id}> a ouvert une candidature.`,
        '',
        'Cliquez sur les boutons ci-dessous pour rejoindre le ticket ou les logs staff.',
      ].join('\n'),
    )
    .setFooter({ text: `Ticket ID: ${ticket.channelId}` });
}

function buildStaffDecisionButtons(channelId) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`staff-accept:${channelId}`)
      .setLabel('Accepter')
      .setEmoji('✅')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`staff-refuse:${channelId}`)
      .setLabel('Refuser')
      .setEmoji('❌')
      .setStyle(ButtonStyle.Danger),
  );
}

function buildDecisionButtons(channelId) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`ticket-join:${channelId}`)
      .setLabel('Rejoindre le salon')
      .setEmoji('👋')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`ticket-delete:${channelId}`)
      .setLabel('Supprimer le poste !')
      .setEmoji('🗑️')
      .setStyle(ButtonStyle.Danger),
  );
}

function buildNotificationButtons(ticketChannelId, staffChannelId) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`notify-join-ticket:${ticketChannelId}`)
      .setLabel('Rejoindre le ticket')
      .setEmoji('👋')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId(`notify-join-staff:${staffChannelId}`)
      .setLabel('Rejoindre les logs staff')
      .setEmoji('🛡️')
      .setStyle(ButtonStyle.Secondary),
  );
}

async function sendTicketOpeningMessages({ channel, config, user, ticket, client }) {
  console.log(`[Ticket] === DÉBUT ENVOI DES 3 MESSAGES ===`);

  const introEmbed = buildTicketIntroEmbed(user, ticket.hiddenWord);
  const prepEmbed = buildPreparationEmbed(client.user, user);

  // Message 1 : Mention + Embed de présentation
  console.log(`[Ticket] >>> Envoi message 1...`);
  await channel.send({
    content: `<@${user.id}>`,
    embeds: [introEmbed],
    allowedMentions: {
      users: [user.id],
    },
  }).then(() => console.log(`[Ticket] ✓ Message 1 envoyé`))
    .catch(err => console.error(`[Ticket] ✗ Erreur message 1:`, err.message));

  // Message 2 : Embed "Génération des questions"
  console.log(`[Ticket] >>> Envoi message 2...`);
  await channel.send({ embeds: [prepEmbed] })
    .then(() => console.log(`[Ticket] ✓ Message 2 envoyé`))
    .catch(err => console.error(`[Ticket] ✗ Erreur message 2:`, err.message));

  // Message 3 : Première question
  if (questions.length > 0) {
    console.log(`[Ticket] >>> Envoi message 3...`);
    const firstQuestionEmbed = buildQuestionEmbed(questions[0]);
    await channel.send({ embeds: [firstQuestionEmbed] })
      .then(() => console.log(`[Ticket] ✓ Message 3 envoyé`))
      .catch(err => console.error(`[Ticket] ✗ Erreur message 3:`, err.message));
  }

  console.log(`[Ticket] === FIN ENVOI DES 3 MESSAGES ===`);
}

async function sendTicketNotification(client, config, ticket, user) {
  const notificationsChannel = await client.channels.fetch(config.notificationsChannelId).catch(() => null);
  if (!notificationsChannel) return;

  const embed = buildNotificationEmbed(config, ticket, user);
  const buttons = buildNotificationButtons(ticket.channelId, ticket.staffChannelId);

  const staffMention = config.staffRoleId ? `<@&${config.staffRoleId}>` : '';
  const recruiterMention = config.recruiterRoleId ? `<@&${config.recruiterRoleId}>` : '';

  const message = await notificationsChannel.send({
    content: `${staffMention} ${recruiterMention}`,
    embeds: [embed],
    components: [buttons],
  });

  ticket.notificationMessageId = message.id;
  await storage.setTicket(ticket.channelId, ticket);
  if (client.activeTickets) {
    client.activeTickets.set(ticket.channelId, ticket);
  }
}

async function sendNextQuestion(client, ticket, channel) {
  if (!ticket) return;

  if (ticket.questionIndex >= questions.length) {
    await finalizeTicket(client, ticket, channel);
    return;
  }

  const question = questions[ticket.questionIndex];
  const embed = buildQuestionEmbed(question);

  // Ne pas renvoyer la première question automatiquement : elle est déjà envoyée lors de l'ouverture du ticket.
  if (ticket.questionIndex === 0) {
    return;
  }

  await channel.send({ embeds: [embed] });
}

async function finalizeTicket(client, ticket, channel) {
  if (ticket.status !== 'collecting') return;
  ticket.status = 'pending';
  await storage.setTicket(ticket.channelId, ticket);

  const summaryEmbed = buildSummaryEmbed(ticket);
  const components = buildDecisionButtons(ticket.channelId);
  const summaryMessage = await channel.send({ embeds: [summaryEmbed], components: [components] });
  ticket.summaryMessageId = summaryMessage.id;
  await storage.setTicket(ticket.channelId, ticket);

  await openStaffChannel(client, ticket, channel.guildId);

  // Envoyer la notification maintenant que staffChannelId est défini
  const config = storage.getGuildConfig(ticket.guildId);
  const user = await client.users.fetch(ticket.userId).catch(() => null);
  if (config && user) {
    await sendTicketNotification(client, config, ticket, user);
  }
}

async function openStaffChannel(client, ticket, guildId) {
  const guild = await client.guilds.fetch(guildId);
  const config = storage.getGuildConfig(guildId);
  if (!config) return;

  const staffCategory = guild.channels.cache.get(config.staffCategoryId)
    ?? await guild.channels.fetch(config.staffCategoryId).catch(() => null);
  if (!staffCategory) return;

  const applicant = await guild.members.fetch(ticket.userId).catch(() => null);
  const pseudo = ticket.answers.pseudo || applicant?.displayName || applicant?.user.username || 'candidat';

  const staffChannel = await guild.channels.create({
    name: `staff-${pseudo.toLowerCase().replace(/[^a-z0-9]/gi, '-')}`.slice(0, 96) || `staff-${ticket.userId}`,
    type: ChannelType.GuildText,
    parent: staffCategory.id,
    permissionOverwrites: [
      {
        id: guild.roles.everyone,
        deny: [PermissionFlagsBits.ViewChannel],
      },
      {
        id: guild.ownerId,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
      },
      {
        id: client.user.id,
        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages],
      },
    ],
  });

  ticket.staffChannelId = staffChannel.id;
  await storage.setTicket(ticket.channelId, ticket);
  if (client.activeTickets) {
    client.activeTickets.set(ticket.channelId, ticket);
  }

  const member = await guild.members.fetch(ticket.userId).catch(() => null);
  const staffEmbed = buildStaffEmbed(guild, ticket, member);
  const buttons = buildStaffDecisionButtons(ticket.channelId);
  const staffMessage = await staffChannel.send({
    embeds: [staffEmbed],
    components: [buttons],
  });

  await staffMessage.react('🟢');
  await staffMessage.react('🔴');
}

async function createRecruitmentChannel(client, interaction, config) {
  const existingTicket = storage.getTicketByUser(interaction.guildId, interaction.user.id);
  if (existingTicket) {
    await interaction.reply({
      content: 'Tu as déjà une candidature en cours. Merci de patienter.',
      ephemeral: true,
    });
    return;
  }

  const guild = interaction.guild;
  const hiddenWord = getRandomHiddenWord();

  const channelName = `recrutement-${interaction.user.username.toLowerCase().replace(/[^a-z0-9]/g, '-')}`.slice(0, 96);
  let channel;
  try {
    channel = await guild.channels.create({
      name: channelName || `recrutement-${interaction.user.id}`,
      type: ChannelType.GuildText,
      parent: config.ticketsCategoryId,
      permissionOverwrites: [
        {
          id: guild.roles.everyone,
          deny: [PermissionFlagsBits.ViewChannel],
        },
        {
          id: interaction.user.id,
          allow: [
            PermissionFlagsBits.ViewChannel,
            PermissionFlagsBits.SendMessages,
            PermissionFlagsBits.ReadMessageHistory,
          ],
        },
        {
          id: client.user.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels],
        },
      ],
    });
  } catch (error) {
    console.error('Erreur lors de la création du salon de candidature :', error);
    await interaction.reply({
      content: "Impossible de créer le salon. Vérifie la configuration et mes permissions.",
      ephemeral: true,
    });
    return;
  }

  const ticket = {
    guildId: guild.id,
    userId: interaction.user.id,
    channelId: channel.id,
    staffChannelId: null,
    hiddenWord,
    status: 'collecting',
    createdAt: Date.now(),
    questionIndex: 0,
    answers: {},
    joinedUsers: [],
    decidedBy: null,
  };

  if (client.activeTickets) {
    client.activeTickets.set(channel.id, ticket);
  }

  // Envoyer les 3 messages initiaux
  await sendTicketOpeningMessages({ channel, config, user: interaction.user, ticket, client });

  // Sauvegarder après l'envoi des messages
  await storage.setTicket(channel.id, ticket);

  await interaction.reply({
    content: 'Ton ticket a été ouvert, merci de répondre aux questions dans le salon créé.',
    ephemeral: true,
  });
}

async function handleStaffDecision(client, interaction, type, channelId) {
  const ticket = (client.activeTickets?.get(channelId)) ?? storage.getTicket(channelId);
  if (!ticket) {
    await interaction.reply({ content: 'Ticket introuvable ou déjà traité.', ephemeral: true });
    return;
  }

  const guild = interaction.guild ?? (await client.guilds.fetch(ticket.guildId));
  const config = storage.getGuildConfig(ticket.guildId);
  if (!config) {
    await interaction.reply({ content: 'Configuration manquante.', ephemeral: true });
    return;
  }

  const isStaff = interaction.member?.roles?.cache?.has(config.staffRoleId)
    || interaction.member?.roles?.cache?.has(config.recruiterRoleId)
    || interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild);

  if (!isStaff) {
    await interaction.reply({ content: "Tu n'as pas la permission pour cette action.", ephemeral: true });
    return;
  }

  const applicant = await guild.members.fetch(ticket.userId).catch(() => null);
  const announceChannel = guild.channels.cache.get(config.announceChannelId)
    ?? await guild.channels.fetch(config.announceChannelId).catch(() => null);

  if (!announceChannel || announceChannel.type !== ChannelType.GuildText) {
    await interaction.reply({ content: 'Salon d\'annonce introuvable.', ephemeral: true });
    return;
  }

  if (type === 'accept') {
    if (config.removeRoleId && applicant) {
      await applicant.roles.remove(config.removeRoleId).catch(() => null);
    }
    if (config.autoRoleIds?.length && applicant) {
      await applicant.roles.add(config.autoRoleIds.filter((roleId) => guild.roles.cache.has(roleId))).catch(() => null);
    }

    await announceChannel.send(
      `<@${ticket.userId}> - Candidature acceptée ! Bienvenue chez la Hooligan Security !\n\nJe vous invite à prendre connaissance des nouveaux salon\n\nLe staff de la Hooligan Security .`,
    );
  } else {
    await announceChannel.send(
      `<@${ticket.userId}>, votre candidature a été refusée.\n\nLe Staff de la Hooligan Security .`,
    );
  }

  // Supprimer le message de notification
  if (ticket.notificationMessageId) {
    const notificationsChannel = guild.channels.cache.get(config.notificationsChannelId)
      ?? await guild.channels.fetch(config.notificationsChannelId).catch(() => null);
    if (notificationsChannel) {
      await notificationsChannel.messages.delete(ticket.notificationMessageId).catch(() => null);
    }
  }

  const ticketChannel = guild.channels.cache.get(ticket.channelId)
    ?? await guild.channels.fetch(ticket.channelId).catch(() => null);
  const staffChannel = guild.channels.cache.get(ticket.staffChannelId)
    ?? await guild.channels.fetch(ticket.staffChannelId).catch(() => null);

  ticket.decidedBy = interaction.user.id;
  await storage.setTicket(ticket.channelId, ticket);

  ticket.status = 'closed';
  await storage.deleteTicket(ticket.channelId);
  if (client.activeTickets) {
    client.activeTickets.delete(ticket.channelId);
  }

  await interaction.reply({ content: `Candidature ${type === 'accept' ? 'acceptée' : 'refusée'} ✅`, ephemeral: true });

  if (ticketChannel) {
    await ticketChannel.delete().catch(() => null);
  }
  if (staffChannel) {
    await staffChannel.delete().catch(() => null);
  }
}

async function handleNotifyJoinTicket(client, interaction, ticketChannelId) {
  const ticketChannel = await client.channels.fetch(ticketChannelId).catch(() => null);
  if (!ticketChannel || ticketChannel.type !== ChannelType.GuildText) {
    await interaction.reply({ content: 'Salon introuvable.', ephemeral: true });
    return;
  }

  await ticketChannel.permissionOverwrites.edit(interaction.user.id, {
    ViewChannel: true,
    SendMessages: true,
    ReadMessageHistory: true,
  });

  const ticket = (client.activeTickets?.get(ticketChannelId)) ?? storage.getTicket(ticketChannelId);
  if (ticket && !ticket.joinedUsers.includes(interaction.user.id)) {
    ticket.joinedUsers.push(interaction.user.id);
    await storage.setTicket(ticketChannelId, ticket);
    if (client.activeTickets) {
      client.activeTickets.set(ticketChannelId, ticket);
    }
  }

  await ticketChannel.send(`<@${interaction.user.id}> a rejoint le ticket.`);

  await interaction.deferReply({ ephemeral: true });
  await interaction.deleteReply();
}

async function handleNotifyJoinStaff(client, interaction, staffChannelId) {
  const staffChannel = await client.channels.fetch(staffChannelId).catch(() => null);
  if (!staffChannel || staffChannel.type !== ChannelType.GuildText) {
    await interaction.reply({ content: 'Salon introuvable.', ephemeral: true });
    return;
  }

  await staffChannel.permissionOverwrites.edit(interaction.user.id, {
    ViewChannel: true,
    SendMessages: true,
    ReadMessageHistory: true,
    AddReactions: true,
  });

  await interaction.deferReply({ ephemeral: true });
  await interaction.deleteReply();
}

async function handleJoinTicket(client, interaction, channelId) {
  const config = storage.getGuildConfig(interaction.guildId);
  if (!config) {
    await interaction.reply({ content: 'Configuration manquante.', ephemeral: true });
    return;
  }

  const ticketChannel = await client.channels.fetch(channelId).catch(() => null);
  if (!ticketChannel || ticketChannel.type !== ChannelType.GuildText) {
    await interaction.reply({ content: 'Salon introuvable.', ephemeral: true });
    return;
  }

  await ticketChannel.permissionOverwrites.edit(interaction.user.id, {
    ViewChannel: true,
    SendMessages: true,
    ReadMessageHistory: true,
  });

  const ticket = (client.activeTickets?.get(channelId)) ?? storage.getTicket(channelId);
  if (ticket && !ticket.joinedUsers.includes(interaction.user.id)) {
    ticket.joinedUsers.push(interaction.user.id);
    await storage.setTicket(channelId, ticket);
    if (client.activeTickets) {
      client.activeTickets.set(channelId, ticket);
    }
  }

  await interaction.reply(`<@${interaction.user.id}> a rejoint le ticket.`);
}

async function handleDeleteTicket(client, interaction, channelId) {
  const ticket = (client.activeTickets?.get(channelId)) ?? storage.getTicket(channelId);
  if (!ticket) {
    await interaction.reply({ content: 'Ticket déjà clôturé.', ephemeral: true });
    return;
  }

  const config = storage.getGuildConfig(ticket.guildId);
  const isAuthorized = interaction.user.id === ticket.userId
    || interaction.memberPermissions?.has(PermissionFlagsBits.ManageChannels)
    || (config && (interaction.member?.roles?.cache?.has(config.staffRoleId) || interaction.member?.roles?.cache?.has(config.recruiterRoleId)));

  if (!isAuthorized) {
    await interaction.reply({ content: 'Seul le candidat, le staff ou les recruteurs peuvent supprimer ce ticket.', ephemeral: true });
    return;
  }

  const guild = interaction.guild ?? (await client.guilds.fetch(ticket.guildId));
  const channel = guild.channels.cache.get(ticket.channelId)
    ?? await guild.channels.fetch(ticket.channelId).catch(() => null);
  const staffChannel = ticket.staffChannelId
    ? guild.channels.cache.get(ticket.staffChannelId) ?? await guild.channels.fetch(ticket.staffChannelId).catch(() => null)
    : null;

  await storage.deleteTicket(ticket.channelId);
  if (client.activeTickets) {
    client.activeTickets.delete(ticket.channelId);
  }

  await interaction.reply({ content: 'Ticket supprimé.', ephemeral: true });

  // Supprimer le message de notification
  if (config && ticket.notificationMessageId) {
    const notificationsChannel = guild.channels.cache.get(config.notificationsChannelId)
      ?? await guild.channels.fetch(config.notificationsChannelId).catch(() => null);
    if (notificationsChannel) {
      await notificationsChannel.messages.delete(ticket.notificationMessageId).catch(() => null);
    }
  }

  if (channel) {
    await channel.delete().catch(() => null);
  }
  if (staffChannel) {
    await staffChannel.delete().catch(() => null);
  }
}

async function handleMessageResponse(client, message) {
  if (message.author.bot) return;

  const ticket = client.activeTickets?.get(message.channel.id);
  if (!ticket) return;
  if (ticket.userId !== message.author.id) return;
  if (ticket.status !== 'collecting') return;

  const question = questions[ticket.questionIndex];
  if (!question) return;

  ticket.answers[question.storeKey] = message.content.trim();
  ticket.questionIndex += 1;

  if (question.storeKey === 'pseudo') {
    const guild = message.guild ?? (await client.guilds.fetch(ticket.guildId));
    const member = await guild.members.fetch(ticket.userId).catch(() => null);
    if (member) {
      await member.setNickname(message.content.trim()).catch(() => null);
    }
  }

  await storage.setTicket(ticket.channelId, ticket);
  if (client.activeTickets) {
    client.activeTickets.set(ticket.channelId, ticket);
  }

  await sendNextQuestion(client, ticket, message.channel);
}

module.exports = {
  buildRecruitmentEmbed,
  createRecruitmentChannel,
  handleStaffDecision,
  handleNotifyJoinTicket,
  handleNotifyJoinStaff,
  handleJoinTicket,
  handleDeleteTicket,
  handleMessageResponse,
  getRandomHiddenWord,
};

