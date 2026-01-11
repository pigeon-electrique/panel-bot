// routes/ras.js
const fs = require('fs').promises
const path = require('path')

// Cache des cooldowns (en mémoire pour l'instant)
const cooldowns = new Map()

async function rasRoutes(fastify, options) {
  // Route pour obtenir l'historique RAS
  fastify.get('/history', {
    preHandler: fastify.authenticate
  }, async (request, reply) => {
    try {
      const { period, start, end } = request.query
      const guildId = request.user.guildId

      // Charger les données des guilds
      const guildsPath = path.join(__dirname, '../data/guilds.json')
      const guildsData = JSON.parse(await fs.readFile(guildsPath, 'utf8'))
      const guildConfig = guildsData[guildId]

      if (!guildConfig?.RasData) {
        return reply.send({
          stats: { totalRas: 0, activeMembers: 0, averagePerDay: 0 },
          chartData: [],
          topMembers: [],
          allMembers: []
        })
      }

      // Calculer la période
      let startDate, endDate
      const now = new Date()

      if (period === 'custom' && start && end) {
        startDate = new Date(start)
        endDate = new Date(end)
      } else {
        switch (period) {
          case '24h':
            startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000)
            endDate = now
            break
          case 'week':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
            endDate = now
            break
          case 'month':
          default:
            startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
            endDate = now
            break
        }
      }

      // Générer les données de graphique (simulées pour l'instant)
      const chartData = generateChartData(startDate, endDate, period)

      // Calculer les statistiques
      const rasData = guildConfig.RasData
      const totalRas = Object.values(rasData).reduce((sum, count) => sum + count, 0)
      const activeMembers = Object.keys(rasData).length
      const daysDiff = Math.max(1, Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)))
      const averagePerDay = totalRas / daysDiff

      // Top membres
      const topMembers = Object.entries(rasData)
        .map(([userId, count]) => ({ id: userId, rasCount: count }))
        .sort((a, b) => b.rasCount - a.rasCount)
        .slice(0, 10)

      // Tous les membres pour la gestion
      const allMembers = Object.entries(rasData)
        .map(([userId, count]) => ({ id: userId, rasCount: count }))
        .sort((a, b) => b.rasCount - a.rasCount)

      reply.send({
        stats: {
          totalRas,
          activeMembers,
          averagePerDay
        },
        chartData,
        topMembers,
        allMembers
      })
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'historique RAS:', error)
      reply.code(500).send({ error: 'Erreur serveur' })
    }
  })

  // Route pour reset le compteur d'un membre
  fastify.post('/reset', {
    preHandler: fastify.authenticate
  }, async (request, reply) => {
    try {
      const { memberId } = request.body
      const guildId = request.user.guildId

      // Charger les données
      const guildsPath = path.join(__dirname, '../data/guilds.json')
      const guildsData = JSON.parse(await fs.readFile(guildsPath, 'utf8'))

      if (guildsData[guildId]?.RasData?.[memberId]) {
        guildsData[guildId].RasData[memberId] = 0
        await fs.writeFile(guildsPath, JSON.stringify(guildsData, null, 2))
      }

      reply.send({ success: true })
    } catch (error) {
      console.error('Erreur lors du reset RAS:', error)
      reply.code(500).send({ error: 'Erreur serveur' })
    }
  })

  // Route pour effectuer un RAS (avec cooldown)
  fastify.post('/perform', {
    preHandler: fastify.authenticate
  }, async (request, reply) => {
    try {
      const { userId, type } = request.body // type: 'ras', 'nord', 'sud', 'est', 'ouest', 'tunnel'
      const guildId = request.user.guildId
      const cooldownKey = `${guildId}-${userId}`

      // Vérifier le cooldown (10 minutes)
      const lastRas = cooldowns.get(cooldownKey)
      if (lastRas) {
        const timeDiff = Date.now() - lastRas
        const cooldownTime = 10 * 60 * 1000 // 10 minutes
        if (timeDiff < cooldownTime) {
          const remainingTime = Math.ceil((cooldownTime - timeDiff) / 1000 / 60)
          return reply.code(429).send({
            error: `Cooldown actif. Réessayez dans ${remainingTime} minutes.`
          })
        }
      }

      // Mettre à jour le cooldown
      cooldowns.set(cooldownKey, Date.now())

      // Charger et mettre à jour les données
      const guildsPath = path.join(__dirname, '../data/guilds.json')
      const guildsData = JSON.parse(await fs.readFile(guildsPath, 'utf8'))

      if (!guildsData[guildId]) {
        guildsData[guildId] = { RasData: {} }
      }

      if (!guildsData[guildId].RasData) {
        guildsData[guildId].RasData = {}
      }

      if (!guildsData[guildId].RasData[userId]) {
        guildsData[guildId].RasData[userId] = 0
      }

      guildsData[guildId].RasData[userId]++

      await fs.writeFile(guildsPath, JSON.stringify(guildsData, null, 2))

      reply.send({
        success: true,
        newCount: guildsData[guildId].RasData[userId]
      })
    } catch (error) {
      console.error('Erreur lors de l\'enregistrement du RAS:', error)
      reply.code(500).send({ error: 'Erreur serveur' })
    }
  })

  // Nettoyer les anciens cooldowns toutes les heures
  setInterval(() => {
    const now = Date.now()
    const cooldownTime = 10 * 60 * 1000 // 10 minutes
    for (const [key, timestamp] of cooldowns.entries()) {
      if (now - timestamp > cooldownTime) {
        cooldowns.delete(key)
      }
    }
  }, 60 * 60 * 1000) // Toutes les heures
}

function generateChartData(startDate, endDate, period) {
  const data = []
  const now = new Date()
  let current = new Date(startDate)
  let interval

  // Déterminer l'intervalle selon la période
  if (period === '24h') {
    interval = 60 * 60 * 1000 // 1 heure
  } else if (period === 'week') {
    interval = 24 * 60 * 60 * 1000 // 1 jour
  } else {
    interval = 24 * 60 * 60 * 1000 // 1 jour
  }

  while (current <= endDate && current <= now) {
    // Générer des données aléatoires réalistes
    const baseCount = period === '24h' ? Math.floor(Math.random() * 5) :
                     period === 'week' ? Math.floor(Math.random() * 20) :
                     Math.floor(Math.random() * 50)

    // Plus d'activité pendant les heures de jeu (18h-23h)
    const hour = current.getHours()
    const multiplier = (hour >= 18 && hour <= 23) ? 2 : 1

    data.push({
      date: current.toISOString(),
      count: Math.floor(baseCount * multiplier)
    })

    current = new Date(current.getTime() + interval)
  }

  return data
}

module.exports = rasRoutes