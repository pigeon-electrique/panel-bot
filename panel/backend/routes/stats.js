const analyticsManager = require('../../../utils/analyticsManager');
const { GUILD_ID } = process.env;

// GET /api/stats/dashboard?period=24h|7d|30d
async function getDashboard(request, reply) {
  try {
    const period = request.query.period || '24h';
    const guildId = GUILD_ID;

    if (!guildId) {
      return reply.code(500).send({ error: 'GUILD_ID non configuré' });
    }

    const stats = analyticsManager.getStats(guildId, period);
    const hours = analyticsManager.getHoursInPeriod(guildId, period);
    const topMessage = analyticsManager.getTopMessageUsers(guildId, period);
    const topVoice = analyticsManager.getTopVoiceUsers(guildId, period);

    // Formater les données pour les graphiques
    const messageChartData = formatMessageData(stats.messages, hours);
    const voiceChartData = formatVoiceData(stats.voice, hours);
    const memberChartData = formatMemberData(stats.members);

    // Calculer les statistiques globales
    const totalMessages = Object.values(stats.messages).reduce((acc, hour) => {
      return acc + Object.values(hour).reduce((a, b) => a + b, 0);
    }, 0);

    const totalVoiceDuration = Object.values(stats.voice).reduce((acc, hour) => {
      return acc + Object.values(hour).reduce((a, b) => a + b, 0);
    }, 0);

    const avgMembers = memberChartData.length > 0
      ? Math.round(memberChartData.reduce((a, b) => a + b.y, 0) / memberChartData.length)
      : 0;

    reply.send({
      period,
      stats: {
        totalMessages,
        totalVoiceDuration: Math.round(totalVoiceDuration / 60), // en minutes
        avgMembers,
        topMessage,
        topVoice
      },
      charts: {
        messages: messageChartData,
        voice: voiceChartData,
        members: memberChartData
      },
      lastUpdated: analyticsManager.data.lastUpdated
    });
  } catch (error) {
    console.error('Erreur dashboard stats:', error);
    reply.code(500).send({ error: error.message });
  }
}

// GET /api/stats/bot-status
async function getBotStatus(request, reply) {
  try {
    const guildId = GUILD_ID;
    
    if (!guildId) {
      return reply.code(500).send({ error: 'GUILD_ID non configuré' });
    }

    const stats = analyticsManager.getStats(guildId, '24h');
    const hours = analyticsManager.getHoursInPeriod(guildId, '24h');

    const isActive = hours.length > 0;
    const lastUpdate = new Date(analyticsManager.data.lastUpdated);
    const minutesSinceUpdate = Math.round((Date.now() - lastUpdate) / 60000);

    reply.send({
      status: isActive ? 'online' : 'offline',
      lastUpdate: lastUpdate.toISOString(),
      minutesSinceUpdate,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      lastUpdated: analyticsManager.data.lastUpdated
    });
  } catch (error) {
    console.error('Erreur bot status:', error);
    reply.code(500).send({ error: error.message });
  }
}

// Fonctions helper pour formater les données

function formatMessageData(messages, hours) {
  return hours.map(hour => {
    const hourData = messages[hour] || {};
    const count = Object.values(hourData).reduce((a, b) => a + b, 0);
    return {
      x: new Date(hour).toLocaleString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit'
      }),
      y: count
    };
  });
}

function formatVoiceData(voice, hours) {
  return hours.map(hour => {
    const hourData = voice[hour] || {};
    const duration = Math.round(Object.values(hourData).reduce((a, b) => a + b, 0) / 60); // en minutes
    return {
      x: new Date(hour).toLocaleString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit'
      }),
      y: duration
    };
  });
}

function formatMemberData(members) {
  return Object.entries(members).map(([hour, count]) => {
    return {
      x: new Date(hour).toLocaleString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit'
      }),
      y: count
    };
  }).sort((a, b) => new Date(a.x) - new Date(b.x));
}

module.exports = async function(fastify) {
  fastify.get('/dashboard', getDashboard);
  fastify.get('/bot-status', getBotStatus);
};
