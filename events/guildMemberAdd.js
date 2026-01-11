const { Events } = require('discord.js');
const effectifCommand = require('../commands/effectif');

module.exports = {
  name: Events.GuildMemberAdd,
  once: false,
  async execute(member) {
    if (!member || !member.guild) return;

    if (effectifCommand && effectifCommand.handleMemberAdd) {
      await effectifCommand.handleMemberAdd(member);
    }
  },
};

