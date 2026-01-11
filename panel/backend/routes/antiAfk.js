// routes/antiAfk.js
const fs = require('fs').promises
const path = require('path')
const jwt = require('jsonwebtoken')
const AuditLogger = require('../utils/auditLogger')

async function antiAfkRoutes(fastify, options) {
  // Fonction d'authentification
  const authenticate = async (request, reply) => {
    try {
      const token = request.headers.authorization?.replace('Bearer ', '') || request.cookies.token
      if (!token) {
        return reply.code(401).send({ error: 'Token manquant' })
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      request.user = decoded
    } catch (err) {
      return reply.code(401).send({ error: 'Token invalide' })
    }
  }

  // Récupérer la configuration anti-AFK
  fastify.get('/', async (request, reply) => {
    await authenticate(request, reply)
    try {
      const guildId = request.user.guildId || process.env.GUILD_ID
      const configPath = path.join(__dirname, '../../..', 'data', 'guilds.json')

      let config = {
        enabled: false,
        channelId: null
      }

      try {
        const data = await fs.readFile(configPath, 'utf8')
        const configs = JSON.parse(data)
        config = configs[guildId]?.antiAfk || config
      } catch (error) {
        // Configuration par défaut
      }

      // Ajouter les stats du service
      const stats = fastify.antiAfkService.getStats()

      reply.send({
        config,
        stats
      })
    } catch (error) {
      console.error('Erreur lors de la récupération de la config anti-AFK:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

  // Mettre à jour la configuration anti-AFK
  fastify.post('/', async (request, reply) => {
    await authenticate(request, reply)
    try {
      const { enabled, channelId } = request.body
      const guildId = request.user.guildId || process.env.GUILD_ID

      // Validation
      if (enabled && !channelId) {
        return reply.code(400).send({ error: 'Salon AFK requis si activé' })
      }

      if (channelId) {
        const guild = fastify.discordClient.guilds.cache.get(guildId)
        const channel = guild?.channels.cache.get(channelId)
        if (!channel) {
          return reply.code(400).send({ error: 'Salon introuvable' })
        }
        if (channel.type !== 2) { // VOICE CHANNEL
          return reply.code(400).send({ error: 'Le salon doit être un salon vocal' })
        }
      }

      const config = {
        enabled: enabled || false,
        channelId: channelId || null
      }

      await fastify.antiAfkService.saveConfig(guildId, config)

      // Logger l'action
      await AuditLogger.logAntiAfkConfig(request, {
        enabled: config.enabled,
        channelId: config.channelId
      })

      reply.send({ success: true })
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la config anti-AFK:', error)
      reply.code(500).send({ error: 'Erreur lors de la sauvegarde' })
    }
  })

  // Récupérer les membres actifs surveillés
  fastify.get('/active-members', async (request, reply) => {
    await authenticate(request, reply)
    try {
      const activeMembers = fastify.antiAfkService.getActiveMembers()
      const guildId = request.user.guildId || process.env.GUILD_ID
      const guild = fastify.discordClient.guilds.cache.get(guildId)

      // Enrichir avec les infos des membres
      const enrichedMembers = activeMembers.map(member => {
        const discordMember = guild?.members.cache.get(member.userId)
        return {
          ...member,
          username: discordMember?.user?.username || 'Utilisateur inconnu',
          avatar: discordMember?.user?.displayAvatarURL({ dynamic: true, size: 64 }),
          channelName: guild?.channels.cache.get(member.channelId)?.name || 'Salon inconnu'
        }
      })

      reply.send({ members: enrichedMembers })
    } catch (error) {
      console.error('Erreur lors de la récupération des membres actifs:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

  // Forcer le déplacement d'un membre vers le salon AFK (pour tests/admin)
  fastify.post('/force-move/:userId', async (request, reply) => {
    await authenticate(request, reply)
    try {
      const { userId } = request.params
      const { reason } = request.body
      const guildId = request.user.guildId || process.env.GUILD_ID

      const guild = fastify.discordClient.guilds.cache.get(guildId)
      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const member = guild.members.cache.get(userId)
      if (!member) {
        return reply.code(404).send({ error: 'Membre non trouvé' })
      }

      if (!member.voice.channelId) {
        return reply.code(400).send({ error: 'Le membre n\'est pas en vocal' })
      }

      await fastify.antiAfkService.moveToAfkChannel(member, reason || 'Déplacement forcé par admin')

      // Logger l'action
      await AuditLogger.logAntiAfkMove(request, {
        targetUserId: userId,
        targetUsername: member.user.username,
        reason: reason || 'Déplacement forcé par admin'
      })

      reply.send({ success: true })
    } catch (error) {
      console.error('Erreur lors du déplacement forcé:', error)
      reply.code(500).send({ error: 'Erreur lors du déplacement' })
    }
  })

  // Tester la configuration
  fastify.post('/test', async (request, reply) => {
    await authenticate(request, reply)
    try {
      const guildId = request.user.guildId || process.env.GUILD_ID
      const configPath = path.join(__dirname, '../../..', 'data', 'guilds.json')

      let config = {}
      try {
        const data = await fs.readFile(configPath, 'utf8')
        config = JSON.parse(data)[guildId]?.antiAfk || {}
      } catch (error) {}

      let testResult = { success: true, message: 'Configuration valide' }

      if (config.enabled) {
        if (!config.channelId) {
          testResult = { success: false, message: 'Salon AFK non configuré' }
        } else {
          const guild = fastify.discordClient.guilds.cache.get(guildId)
          const channel = guild?.channels.cache.get(config.channelId)
          if (!channel) {
            testResult = { success: false, message: 'Salon AFK introuvable' }
          } else if (channel.type !== 2) {
            testResult = { success: false, message: 'Le salon AFK doit être un salon vocal' }
          }
        }
      }

      reply.send(testResult)
    } catch (error) {
      console.error('Erreur lors du test de configuration:', error)
      reply.code(500).send({ error: 'Erreur lors du test' })
    }
  })

  // Redémarrer le service (utile après config)
  fastify.post('/restart', async (request, reply) => {
    try {
      fastify.antiAfkService.stopMonitoring()
      await fastify.antiAfkService.init()

      reply.send({ success: true, message: 'Service redémarré' })
    } catch (error) {
      console.error('Erreur lors du redémarrage du service:', error)
      reply.code(500).send({ error: 'Erreur lors du redémarrage' })
    }
  })
}

module.exports = antiAfkRoutes
