const { Events } = require('discord.js');
const { getGuildData } = require('../utils/dataManager');
const effectifCommand = require('../commands/effectif');

module.exports = {
  name: Events.GuildMemberUpdate,
  once: false,
  async execute(oldMember, newMember) {
    if (!newMember || !newMember.guild) return;

    try {
      if (oldMember.partial) {
        oldMember = await oldMember.fetch().catch(() => oldMember);
      }
    } catch (_) {}
    
    try {
      if (newMember.partial) {
        newMember = await newMember.fetch().catch(() => newMember);
      }
    } catch (_) {
      return;
    }

    if (effectifCommand && effectifCommand.handleMemberUpdate) {
      await effectifCommand.handleMemberUpdate(oldMember, newMember);
    }
  },
};

