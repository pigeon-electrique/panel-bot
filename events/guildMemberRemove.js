const { Events } = require('discord.js');
const effectifCommand = require('../commands/effectif');

module.exports = {
  name: Events.GuildMemberRemove,
  once: false,
  async execute(member) {
    if (!member || !member.guild) return;

    if (effectifCommand && effectifCommand.handleMemberRemove) {
      await effectifCommand.handleMemberRemove(member);
    }
  },
};

