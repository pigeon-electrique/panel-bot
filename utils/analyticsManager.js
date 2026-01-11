const fs = require('fs');
const path = require('path');

const ANALYTICS_FILE = path.join(__dirname, '../data/analytics.json');

class AnalyticsManager {
  constructor() {
    this.data = this.loadAnalytics();
    this.voiceTimers = new Map(); // userId -> startTime
  }

  loadAnalytics() {
    try {
      if (fs.existsSync(ANALYTICS_FILE)) {
        const content = fs.readFileSync(ANALYTICS_FILE, 'utf8');
        return JSON.parse(content);
      }
    } catch (error) {
      console.error('Erreur lecture analytics:', error.message);
    }
    return {
      messages: {},
      voice: {},
      members: {},
      lastUpdated: new Date().toISOString()
    };
  }

  saveAnalytics() {
    try {
      fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error('Erreur sauvegarde analytics:', error.message);
    }
  }

  getHourKey(timestamp = new Date()) {
    const d = new Date(timestamp);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hour = String(d.getHours()).padStart(2, '0');
    return `${year}-${month}-${day}T${hour}:00:00Z`;
  }

  // Enregistrer un message
  recordMessage(userId, guildId) {
    if (!this.data.messages[guildId]) {
      this.data.messages[guildId] = {};
    }

    const hourKey = this.getHourKey();
    if (!this.data.messages[guildId][hourKey]) {
      this.data.messages[guildId][hourKey] = {};
    }

    if (!this.data.messages[guildId][hourKey][userId]) {
      this.data.messages[guildId][hourKey][userId] = 0;
    }

    this.data.messages[guildId][hourKey][userId]++;
    this.data.lastUpdated = new Date().toISOString();
    this.saveAnalytics();
  }

  // Enregistrer l'entrée en vocal
  startVoiceSession(userId, guildId) {
    const key = `${guildId}:${userId}`;
    this.voiceTimers.set(key, Date.now());
  }

  // Enregistrer la sortie de vocal
  recordVoiceSession(userId, guildId) {
    const key = `${guildId}:${userId}`;
    const startTime = this.voiceTimers.get(key);
    
    if (!startTime) return; // Pas de session trouvée

    const duration = Math.round((Date.now() - startTime) / 1000); // en secondes
    this.voiceTimers.delete(key);

    if (!this.data.voice[guildId]) {
      this.data.voice[guildId] = {};
    }

    const hourKey = this.getHourKey();
    if (!this.data.voice[guildId][hourKey]) {
      this.data.voice[guildId][hourKey] = {};
    }

    if (!this.data.voice[guildId][hourKey][userId]) {
      this.data.voice[guildId][hourKey][userId] = 0;
    }

    this.data.voice[guildId][hourKey][userId] += duration;
    this.data.lastUpdated = new Date().toISOString();
    this.saveAnalytics();
  }

  // Enregistrer le nombre de membres
  recordMembers(count, guildId) {
    if (!this.data.members[guildId]) {
      this.data.members[guildId] = {};
    }

    const hourKey = this.getHourKey();
    this.data.members[guildId][hourKey] = count;
    this.data.lastUpdated = new Date().toISOString();
    this.saveAnalytics();
  }

  // Obtenir les stats pour une période
  getStats(guildId, period = '24h') {
    const now = new Date();
    let fromDate = new Date(now);

    switch (period) {
      case '24h':
        fromDate.setHours(fromDate.getHours() - 24);
        break;
      case '7d':
        fromDate.setDate(fromDate.getDate() - 7);
        break;
      case '30d':
        fromDate.setDate(fromDate.getDate() - 30);
        break;
      default:
        fromDate = new Date(period); // custom: timestamp
    }

    const messageStats = this.filterStatsByPeriod(this.data.messages[guildId] || {}, fromDate);
    const voiceStats = this.filterStatsByPeriod(this.data.voice[guildId] || {}, fromDate);
    const memberStats = this.filterStatsByPeriod(this.data.members[guildId] || {}, fromDate);

    return {
      messages: messageStats,
      voice: voiceStats,
      members: memberStats,
      period
    };
  }

  filterStatsByPeriod(stats, fromDate) {
    const filtered = {};
    for (const [hourKey, data] of Object.entries(stats)) {
      const hourDate = new Date(hourKey);
      if (hourDate >= fromDate) {
        filtered[hourKey] = data;
      }
    }
    return filtered;
  }

  // Obtenir top 5 des utilisateurs par messages
  getTopMessageUsers(guildId, period = '24h') {
    const stats = this.getStats(guildId, period);
    const userCounts = {};

    for (const [, userMessages] of Object.entries(stats.messages)) {
      for (const [userId, count] of Object.entries(userMessages)) {
        userCounts[userId] = (userCounts[userId] || 0) + count;
      }
    }

    return Object.entries(userCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([userId, count]) => ({ userId, count }));
  }

  // Obtenir top 5 des utilisateurs par temps vocal
  getTopVoiceUsers(guildId, period = '24h') {
    const stats = this.getStats(guildId, period);
    const userDurations = {};

    for (const [, userVoice] of Object.entries(stats.voice)) {
      for (const [userId, duration] of Object.entries(userVoice)) {
        userDurations[userId] = (userDurations[userId] || 0) + duration;
      }
    }

    return Object.entries(userDurations)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([userId, duration]) => ({ userId, duration }));
  }

  // Obtenir les heures avec données (pour ne pas avoir de trous)
  getHoursInPeriod(guildId, period = '24h') {
    const stats = this.getStats(guildId, period);
    const hours = new Set();

    for (const hourKey of Object.keys(stats.messages)) {
      hours.add(hourKey);
    }
    for (const hourKey of Object.keys(stats.voice)) {
      hours.add(hourKey);
    }
    for (const hourKey of Object.keys(stats.members)) {
      hours.add(hourKey);
    }

    return Array.from(hours).sort();
  }
}

module.exports = new AnalyticsManager();
