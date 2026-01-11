const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, RoleSelectMenuBuilder, StringSelectMenuBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ComponentType } = require('discord.js');
const { getGuildData, updateGuildData, initGuild, setEffectifPanel } = require('../utils/dataManager');

const DEFAULT_PREFIXES = ['👑 |', '⚡ |', '🏛️ |', '🎖️ |', '🥈 |', '🧪 |', '👾 |', '🏹 |', '🪖 |', '🧐 |'];

function escapeForRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const SEPARATOR = '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━';

const effectifCommand = {
  data: new SlashCommandBuilder()
    .setName('effectif')
    .setDescription('Gestion des effectifs')
    .addSubcommand(subcommand =>
      subcommand
        .setName('setup')
        .setDescription('Configurer les rôles à afficher dans l\'embed (ouvre un menu multi-sélection)')
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('show')
        .setDescription('Afficher les effectifs de la notsobad')
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('prefix')
        .setDescription('Configurer les préfixes emoji pour chaque rôle')
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('prefix_list')
        .setDescription('Afficher les préfixes configurés pour chaque rôle')
    ),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();
    if (subcommand === 'show') {
      await interaction.deferReply({ ephemeral: false });
    }

    try {
      const guildId = interaction.guild.id;
      await initGuild(guildId);

      switch (subcommand) {
        case 'setup':
          await handleSetup(interaction, guildId);
          break;
        case 'show':
          await handleShow(interaction, guildId);
          break;
        case 'prefix':
          await handlePrefix(interaction, guildId);
          break;
        case 'prefix_list':
          await handlePrefixList(interaction, guildId);
          break;
      }
    } catch (error) {
      console.error('Erreur effectif:', error);
      if (interaction.replied || interaction.deferred) {
        await interaction.editReply({
          content: '❌ Une erreur est survenue lors de l\'exécution de la commande.',
          ephemeral: true
        });
      } else {
        await interaction.reply({
          content: '❌ Une erreur est survenue lors de l\'exécution de la commande.',
          ephemeral: true
        });
      }
    }
  }
};

module.exports = effectifCommand;
module.exports.refreshEffectifPanel = refreshEffectifPanel;
module.exports.handleMemberUpdate = handleMemberUpdate;
module.exports.handleMemberAdd = handleMemberAdd;
module.exports.handleMemberRemove = handleMemberRemove;

async function handleSetup(interaction, guildId) {
  const guild = interaction.guild;

  const customId = `effectif_setup_roles_${Date.now()}`;
  const roleSelectMenu = new RoleSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder('Cliquez ici et sélectionnez les rôles à afficher')
    .setMinValues(1)
    .setMaxValues(25);

  const row = new ActionRowBuilder().addComponents(roleSelectMenu);

  const menuMessage = await interaction.reply({
    content: '📋 Veuillez sélectionner les rôles que vous souhaitez afficher dans l\'embed (vous pouvez en sélectionner plusieurs) :',
    components: [row],
    fetchReply: true
  });

  try {
    const selection = await menuMessage.awaitMessageComponent({
      componentType: ComponentType.RoleSelect,
      time: 60000
    });

    const selectedRoleIds = selection.values || [];

    if (selectedRoleIds.length === 0) {
      await selection.update({ content: '❌ Aucun rôle sélectionné.', components: [] });
      return;
    }

    const validRoles = [];
    const invalidRoles = [];

    for (const roleId of selectedRoleIds) {
      const role = guild.roles.cache.get(roleId);
      if (role && role.name !== '@everyone') {
        validRoles.push(roleId);
      } else {
        invalidRoles.push(roleId);
      }
    }

    if (validRoles.length === 0) {
      await selection.update({
        content: '❌ Aucun rôle valide sélectionné.',
        components: []
      });
      return;
    }

    await updateGuildData(guildId, data => {
      data.configuredRoles = validRoles;
      if (!data.rolePrefixes) {
        data.rolePrefixes = {};
      }
      return data;
    });

    let responseMessage = `✅ Configuration mise à jour !\n\n**${validRoles.length}** rôle(s) configuré(s) :\n`;
    for (const roleId of validRoles) {
      responseMessage += `• <@&${roleId}>\n`;
    }
    if (invalidRoles.length > 0) {
      responseMessage += `\n⚠️ ${invalidRoles.length} rôle(s) invalide(s) ignoré(s).`;
    }
    responseMessage += `\n\n💡 Utilisez \`/effectif prefix\` pour configurer les préfixes emoji de chaque rôle.`;

    await selection.update({
      content: responseMessage,
      components: []
    });

    await refreshEffectifPanel(guild, { updatedBy: interaction.user.username });
  } catch (err) {
    try {
      await menuMessage.edit({
        content: '⏳ Sélection expirée ou annulée.',
        components: []
      });
    } catch (_) {}
  }
}

async function handlePrefix(interaction, guildId) {
  const guild = interaction.guild;
  const guildData = await getGuildData(guildId);

  if (!guildData || !guildData.configuredRoles || guildData.configuredRoles.length === 0) {
    await interaction.reply({
      content: '❌ Aucun rôle configuré. Utilisez `/effectif setup` d\'abord.',
      ephemeral: true
    });
    return;
  }

  const configuredRoles = guildData.configuredRoles
    .map(roleId => {
      const role = guild.roles.cache.get(roleId);
      if (!role) return null;
      return { id: roleId, name: role.name, position: role.position };
    })
    .filter(Boolean)
    .sort((a, b) => b.position - a.position);

  if (configuredRoles.length === 0) {
    await interaction.reply({
      content: '❌ Aucun rôle valide trouvé.',
      ephemeral: true
    });
    return;
  }

  const options = configuredRoles.map((role, index) => {
    const currentPrefix = guildData.rolePrefixes?.[role.id] || 'Non défini';
    return {
      label: role.name.substring(0, 100),
      description: `Préfixe actuel: ${currentPrefix}`.substring(0, 100),
      value: role.id
    };
  });

  const customId = `effectif_prefix_select_${Date.now()}`;
  const selectMenu = new StringSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder('Sélectionnez un rôle pour modifier son préfixe')
    .addOptions(options);

  const row = new ActionRowBuilder().addComponents(selectMenu);

  const menuMessage = await interaction.reply({
    content: '🎨 **Configuration des préfixes**\n\nSélectionnez un rôle pour définir son préfixe emoji (ex: `👑 |`, `⚡ |`) :',
    components: [row],
    ephemeral: true,
    fetchReply: true
  });

  try {
    const roleSelection = await menuMessage.awaitMessageComponent({
      componentType: ComponentType.StringSelect,
      time: 60000
    });

    const selectedRoleId = roleSelection.values[0];
    const selectedRole = guild.roles.cache.get(selectedRoleId);
    const currentPrefix = guildData.rolePrefixes?.[selectedRoleId] || '';

    const modal = new ModalBuilder()
      .setCustomId(`effectif_prefix_modal_${selectedRoleId}_${Date.now()}`)
      .setTitle(`Préfixe pour ${selectedRole?.name || 'Rôle'}`.substring(0, 45));

    const prefixInput = new TextInputBuilder()
      .setCustomId('prefix_input')
      .setLabel('Préfixe emoji (ex: 👑 | ou laissez vide)')
      .setStyle(TextInputStyle.Short)
      .setPlaceholder('👑 |')
      .setValue(currentPrefix)
      .setRequired(false)
      .setMaxLength(20);

    const actionRow = new ActionRowBuilder().addComponents(prefixInput);
    modal.addComponents(actionRow);

    await roleSelection.showModal(modal);

    try {
      const modalSubmit = await roleSelection.awaitModalSubmit({
        time: 120000,
        filter: i => i.customId.startsWith(`effectif_prefix_modal_${selectedRoleId}`)
      });

      const newPrefix = modalSubmit.fields.getTextInputValue('prefix_input').trim();

      await updateGuildData(guildId, data => {
        if (!data.rolePrefixes) {
          data.rolePrefixes = {};
        }
        if (newPrefix) {
          data.rolePrefixes[selectedRoleId] = newPrefix;
        } else {
          delete data.rolePrefixes[selectedRoleId];
        }
        return data;
      });

      if (newPrefix) {
        await modalSubmit.reply({
          content: `✅ Préfixe pour <@&${selectedRoleId}> défini sur : **${newPrefix}**\n\nLes membres avec ce rôle auront leur pseudo modifié automatiquement.`,
          ephemeral: true
        });
      } else {
        await modalSubmit.reply({
          content: `✅ Préfixe supprimé pour <@&${selectedRoleId}>`,
          ephemeral: true
        });
      }

    } catch (modalErr) {
      console.error('Modal timeout ou erreur:', modalErr);
    }

  } catch (err) {
    try {
      await interaction.editReply({
        content: '⏳ Sélection expirée.',
        components: []
      });
    } catch (_) {}
  }
}

async function handlePrefixList(interaction, guildId) {
  const guild = interaction.guild;
  const guildData = await getGuildData(guildId);

  if (!guildData || !guildData.configuredRoles || guildData.configuredRoles.length === 0) {
    await interaction.reply({
      content: '❌ Aucun rôle configuré. Utilisez `/effectif setup` d\'abord.',
      ephemeral: true
    });
    return;
  }

  const configuredRoles = guildData.configuredRoles
    .map(roleId => {
      const role = guild.roles.cache.get(roleId);
      if (!role) return null;
      return { id: roleId, name: role.name, position: role.position };
    })
    .filter(Boolean)
    .sort((a, b) => b.position - a.position);

  const lines = configuredRoles.map(role => {
    const prefix = guildData.rolePrefixes?.[role.id];
    if (prefix) {
      return `<@&${role.id}> → \`${prefix}\``;
    } else {
      return `<@&${role.id}> → *Aucun préfixe*`;
    }
  });

  const embed = new EmbedBuilder()
    .setTitle('🎨 Préfixes configurés')
    .setColor(0xFFD100)
    .setDescription(lines.join('\n') || 'Aucun préfixe configuré')
    .setFooter({ text: 'Utilisez /effectif prefix pour modifier' });

  await interaction.reply({
    embeds: [embed],
    ephemeral: true
  });
}

async function handleShow(interaction, guildId) {
  const guild = interaction.guild;
  const guildData = await getGuildData(guildId);

  if (!guildData || !guildData.configuredRoles || guildData.configuredRoles.length === 0) {
    await interaction.editReply({
      content: '❌ Aucun rôle configuré. Utilisez `/effectif setup` pour configurer les rôles à afficher.',
      ephemeral: true
    });
    return;
  }

  const { embed, allowedMentions, error } = await buildEffectifEmbed(guild, guildData, {
    updatedBy: interaction.user.username,
    includeMentions: true
  });

  if (error) {
    await interaction.editReply({ content: error, ephemeral: true });
    return;
  }

  await interaction.editReply({
    embeds: [embed],
    allowedMentions
  });

  const sentMessage = await interaction.fetchReply();
  await setEffectifPanel(guildId, {
    channelId: sentMessage.channelId,
    messageId: sentMessage.id,
    updatedAt: new Date().toISOString()
  });
}

async function refreshEffectifPanel(guild, options = {}) {
  const guildData = await getGuildData(guild.id);
  if (!guildData || !guildData.configuredRoles || guildData.configuredRoles.length === 0) {
    return;
  }

  if (!guildData.effectifPanel || !guildData.effectifPanel.channelId || !guildData.effectifPanel.messageId) {
    return;
  }

  try {
    const channel = guild.channels.cache.get(guildData.effectifPanel.channelId)
      || await guild.channels.fetch(guildData.effectifPanel.channelId).catch(() => null);
    if (!channel || !channel.isTextBased()) {
      return;
    }

    const panelMessage = await channel.messages.fetch(guildData.effectifPanel.messageId).catch(() => null);
    if (!panelMessage) {
      await setEffectifPanel(guild.id, null);
      return;
    }
    const { embed, error } = await buildEffectifEmbed(guild, guildData, {
      updatedBy: options.updatedBy || 'Mise à jour auto',
      includeMentions: false
    });

    if (error || !embed) return;

    const editResult = await Promise.race([
      panelMessage.edit({ embeds: [embed], allowedMentions: { parse: [], repliedUser: false } }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Edit timeout')), 10000))
    ]).catch(() => null);

    if (editResult) {
      try {
        await setEffectifPanel(guild.id, {
          channelId: guildData.effectifPanel.channelId,
          messageId: guildData.effectifPanel.messageId,
          updatedAt: new Date().toISOString()
        });
      } catch (_) {}
    }
  } catch (_) {}
}

async function handleMemberUpdate(oldMember, newMember) {
  if (!newMember || !newMember.guild) return;

  try {
    if (oldMember.partial) oldMember = await oldMember.fetch().catch(() => oldMember);
  } catch (_) {}
  try {
    if (newMember.partial) newMember = await newMember.fetch().catch(() => newMember);
  } catch (_) {
    return;
  }

  const guild = newMember.guild;
  const guildData = await getGuildData(guild.id);
  if (!guildData || !guildData.configuredRoles || guildData.configuredRoles.length === 0) {
    return;
  }

  const relevantRoles = new Set(guildData.configuredRoles);
  const oldRelevant = new Set([...oldMember.roles.cache.keys()].filter(id => relevantRoles.has(id)));
  const newRelevant = new Set([...newMember.roles.cache.keys()].filter(id => relevantRoles.has(id)));

  const changed = oldRelevant.size !== newRelevant.size
    || [...oldRelevant].some(id => !newRelevant.has(id))
    || [...newRelevant].some(id => !oldRelevant.has(id));

  if (!changed) {
    return;
  }

  console.log(`✅ Changement de rôle détecté pour ${newMember.user.tag}`);
  
  try {
    const configured = guildData.configuredRoles || [];
    const configuredWithPos = configured
      .map(id => {
        const r = guild.roles.cache.get(id);
        if (!r) return null;
        return { id, position: r.position };
      })
      .filter(Boolean)
      .sort((a, b) => b.position - a.position);

    let oldTop = null;
    let newTop = null;
    for (const r of configuredWithPos) {
      if (!oldTop && oldMember.roles.cache.has(r.id)) oldTop = r.id;
      if (!newTop && newMember.roles.cache.has(r.id)) newTop = r.id;
      if (oldTop && newTop) break;
    }

    if (oldTop !== newTop) {
      await applyRolePrefixToMember(newMember, oldTop, newTop, guildData);
    }
  } catch (err) {
    console.error('Erreur application préfixe:', err);
  }

  await refreshEffectifPanel(guild, { updatedBy: 'Mise à jour auto' });
}

function getRolePrefixes(guildData) {
  return guildData?.rolePrefixes || {};
}

async function applyRolePrefixToMember(member, oldRoleId, newRoleId, guildData) {
  if (!member || !member.guild) return;
  const userId = member.id;

  const rolePrefixes = getRolePrefixes(guildData);
  const oldPrefix = oldRoleId ? rolePrefixes[oldRoleId] : null;
  const newPrefix = newRoleId ? rolePrefixes[newRoleId] : null;

  const stored = guildData?.members?.[userId];
  const storedApplied = stored && stored.appliedPrefix ? stored.appliedPrefix : null;
  
  if (!oldPrefix && !newPrefix && !storedApplied) return;

  const rawPrefixes = Object.values(rolePrefixes).filter(Boolean);
  const prefixSet = new Set();
  for (const p of rawPrefixes) {
    const t = p.trim();
    prefixSet.add(t);
    prefixSet.add(t.replace(/\|/g, '｜'));
    prefixSet.add(t.replace(/｜/g, '|'));
  }
  const prefixes = Array.from(prefixSet);
  let stripRegex = null;
  if (prefixes.length > 0) {
    const escaped = prefixes.map(p => escapeForRegex(p)).join('|');
    stripRegex = new RegExp('^(?:(?:' + escaped + ')\\s*)+', 'u');
  }

  const currentNick = member.nickname || null;
  let strippedCurrent = null;

  if (currentNick) {
    if (storedApplied) {
      const base = storedApplied.trim();
      const vars = new Set([base, base.replace(/\|/g, '｜'), base.replace(/｜/g, '|')]);
      const escApplied = Array.from(vars).map(v => escapeForRegex(v)).join('|');
      const specificRegex = new RegExp('^(?:(?:' + escApplied + ')\\s*)+', 'u');
      strippedCurrent = currentNick.replace(specificRegex, '').trim();
    }
    if ((!strippedCurrent || strippedCurrent.length === 0) && stripRegex) {
      strippedCurrent = currentNick.replace(stripRegex, '').trim();
    }
    if ((!strippedCurrent || strippedCurrent === currentNick) && /[\|｜]/.test(currentNick)) {
      try {
        const genericRegex = new RegExp('^(?:(?:\\S+)\\s*[｜|]\\s*)+', 'u');
        const altStripped = currentNick.replace(genericRegex, '').trim();
        if (altStripped && altStripped.length > 0 && altStripped !== currentNick) {
          strippedCurrent = altStripped;
        }
      } catch (_) {}
    }
    if (!strippedCurrent) strippedCurrent = currentNick.trim();
  }

  const basePseudo = (strippedCurrent && strippedCurrent.length > 0)
    ? strippedCurrent
    : (stored && stored.pseudo ? stored.pseudo : member.user.username);

  let newNick = null;
  if (newPrefix) {
    const allowed = Math.max(1, 32 - (newPrefix.length + 1));
    const truncated = basePseudo.length > allowed ? basePseudo.slice(0, allowed) : basePseudo;
    newNick = `${newPrefix} ${truncated}`;
  } else {
    const allowed = 32;
    const truncated = basePseudo.length > allowed ? basePseudo.slice(0, allowed) : basePseudo;
    newNick = `${truncated}`;
  }

  const existingNick = member.nickname || null;
  if (existingNick === newNick) return;

  try {
    if (!member.manageable) {
      console.log(`⚠️ Impossible de modifier le pseudo de ${member.user.tag} (pas les permissions)`);
      return;
    }
    await member.setNickname(newNick);
    console.log(`✅ Pseudo de ${member.user.tag} modifié: ${newNick}`);

    try {
      await updateGuildData(member.guild.id, data => {
        if (!data.members) data.members = {};
        if (!data.members[userId]) data.members[userId] = {};
        if (newPrefix) {
          data.members[userId].appliedPrefix = newPrefix;
        } else {
          if (data.members[userId].hasOwnProperty('appliedPrefix')) delete data.members[userId].appliedPrefix;
        }
        return data;
      });
    } catch (_) {}
  } catch (err) {
    console.error(`❌ Erreur setNickname pour ${member.user.tag}:`, err.message);
  }
}

async function handleMemberAdd(member) {
  if (!member || !member.guild) return;
  await refreshEffectifPanel(member.guild, { updatedBy: 'Mise à jour auto' });
}

async function handleMemberRemove(member) {
  if (!member || !member.guild) return;
  await refreshEffectifPanel(member.guild, { updatedBy: 'Mise à jour auto' });
}

async function buildEffectifEmbed(guild, guildData, options = {}) {
  const includeMentions = options.includeMentions ?? false;
  const updatedBy = options.updatedBy || 'Mise à jour auto';

  let allMembers = Array.from(guild.members.cache.values());

  if (allMembers.length < 10) {
    try {
      allMembers = await guild.members.fetch().then(collection => Array.from(collection.values()));
    } catch (err) {}
  }

  allMembers = allMembers.filter(m => !m.user.bot);

  const configuredRolesWithPosition = guildData.configuredRoles
    .map(roleId => {
      const role = guild.roles.cache.get(roleId);
      if (!role || role.name === '@everyone') return null;
      return { id: roleId, role, position: role.position };
    })
    .filter(Boolean)
    .sort((a, b) => b.position - a.position);

  if (configuredRolesWithPosition.length === 0) {
    return {
      embed: null,
      allowedMentions: { parse: [], repliedUser: false },
      error: '❌ Aucun rôle valide configuré.'
    };
  }

  const membersByRole = {};
  for (const roleInfo of configuredRolesWithPosition) {
    membersByRole[roleInfo.id] = [];
  }

  const membersPlaced = new Set();

  for (const member of allMembers) {
    for (const roleInfo of configuredRolesWithPosition) {
      if (member.roles.cache.has(roleInfo.id) && !membersPlaced.has(member.id)) {
        membersByRole[roleInfo.id].push(member);
        membersPlaced.add(member.id);
        break;
      }
    }
  }

  const mentionedUsers = new Set();
  const mentionedRoles = new Set();
  const uniqueMembers = new Set();
  const embed = new EmbedBuilder()
    .setTitle('📊 EFFECTIF DE LA NOTSOBAD')
    .setColor(0xFFD100)
    .setDescription('\u200B\n')
    .setThumbnail(guild.iconURL({ size: 256, dynamic: true }) || null);

  for (const roleInfo of configuredRolesWithPosition) {
    const roleId = roleInfo.id;
    const role = roleInfo.role;
    const members = membersByRole[roleId];
    const count = members.length;
    mentionedRoles.add(role.id);

    let value;
    if (count > 0) {
      const sortedMembers = members.sort((a, b) =>
        a.displayName.localeCompare(b.displayName, 'fr', { sensitivity: 'base' })
      );
      const bulletLines = sortedMembers.map(member => {
        mentionedUsers.add(member.id);
        uniqueMembers.add(member.id);
        return `• <@${member.id}>`;
      });
      value = `\u200B\n${bulletLines.join('\n')}\n\u200B`;
      if (value.length > 1024) {
        value = value.slice(0, 1010) + '\n…\n\u200B';
      }
    } else {
      value = `\n*Aucun membre*\n\u200B`;
    }

    embed.addFields({
      name: `__${role.name.toUpperCase()}__ · **${count}**`,
      value,
      inline: false
    });
  }

  const now = new Date();
  const formattedDate = formatDate(now);
  const totalLine = `**Total effectif : ${uniqueMembers.size}**`;
  const updateLine = `Dernière mise à jour • ${updatedBy} • ${formattedDate}`;

  embed.addFields({
    name: SEPARATOR,
    value: `${totalLine}\n${updateLine}`,
    inline: false
  });

  const allowedMentions = includeMentions
    ? {
        users: Array.from(mentionedUsers).slice(0, 100),
        roles: Array.from(mentionedRoles).slice(0, 100),
        repliedUser: false
      }
    : { parse: [], repliedUser: false };

  return { embed, allowedMentions };
}

function formatDate(date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
}
