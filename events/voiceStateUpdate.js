const { Events } = require('discord.js');
const analyticsManager = require('../utils/analyticsManager');

module.exports = {
  name: Events.VoiceStateUpdate,
  once: false,
  async execute(oldState, newState) {
    if (!newState.guild) return;

    // Utilisateur rejoint le vocal
    if (!oldState.channelId && newState.channelId) {
      try {
        analyticsManager.startVoiceSession(newState.member.id, newState.guild.id);
      } catch (error) {
        console.error('Erreur start vocal:', error.message);
      }
    }
    // Utilisateur quitté le vocal
    else if (oldState.channelId && !newState.channelId) {
      try {
        analyticsManager.recordVoiceSession(newState.member.id, newState.guild.id);
      } catch (error) {
        console.error('Erreur end vocal:', error.message);
      }
    }
    // Changement de channel vocal
    else if (oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId) {
      try {
        analyticsManager.recordVoiceSession(newState.member.id, newState.guild.id);
        analyticsManager.startVoiceSession(newState.member.id, newState.guild.id);
      } catch (error) {
        console.error('Erreur switch vocal:', error.message);
      }
    }
  },
};
