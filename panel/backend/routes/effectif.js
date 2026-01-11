// routes/effectif.js
const fs = require('fs').promises
const path = require('path')

async function effectifRoutes(fastify, options) {
  // Middleware d'authentification admin
  fastify.addHook('preHandler', fastify.authenticate)

  // Récupérer la liste des membres avec leurs rôles
  fastify.get('/members', async (request, reply) => {
    try {
      const guildId = request.session.user.guildId
      const dataPath = path.join(__dirname, '../../..', 'data', 'guilds.json')

      let guildsData = {}
      try {
        const data = await fs.readFile(dataPath, 'utf8')
        guildsData = JSON.parse(data)
      } catch (error) {
        // Fichier n'existe pas encore
      }

      const guildData = guildsData[guildId] || {}

      // Récupérer les membres via Discord.js
      const guild = fastify.discordClient.guilds.cache.get(guildId)
      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const members = []
      for (const [memberId, member] of guild.members.cache) {
        members.push({
          userId: memberId,
          username: member.user.username,
          nickname: member.nickname,
          avatar: member.user.displayAvatarURL({ dynamic: true, size: 64 }),
          roles: member.roles.cache.map(role => role.id),
          joinedAt: member.joinedAt,
          isBot: member.user.bot
        })
      }

      // Trier par date d'arrivée (plus récent en premier)
      members.sort((a, b) => new Date(b.joinedAt) - new Date(a.joinedAt))

      reply.send({ members })
    } catch (error) {
      console.error('Erreur lors de la récupération des membres:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

  // Récupérer les statistiques des effectifs
  fastify.get('/stats', async (request, reply) => {
    try {
      const guildId = request.session.user.guildId
      const guild = fastify.discordClient.guilds.cache.get(guildId)

      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const now = new Date()
      const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

      let totalMembers = 0
      let newThisMonth = 0
      let activeMembers = 0

      for (const [memberId, member] of guild.members.cache) {
        if (member.user.bot) continue

        totalMembers++

        if (member.joinedAt > oneMonthAgo) {
          newThisMonth++
        }

        // Considérer comme actif si le membre a un rôle ou a parlé récemment
        // Pour simplifier, on compte tous les membres non-bot comme actifs
        activeMembers++
      }

      const retentionRate = totalMembers > 0 ? Math.round((activeMembers / totalMembers) * 100) : 0

      reply.send({
        stats: {
          totalMembers,
          newThisMonth,
          activeMembers,
          retentionRate
        }
      })
    } catch (error) {
      console.error('Erreur lors de la récupération des stats:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

  // Mettre à jour un membre (pseudo, rôles)
  fastify.post('/update', async (request, reply) => {
    try {
      const { memberId, nickname, roles } = request.body
      const guildId = request.session.user.guildId

      const guild = fastify.discordClient.guilds.cache.get(guildId)
      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const member = guild.members.cache.get(memberId)
      if (!member) {
        return reply.code(404).send({ error: 'Membre non trouvé' })
      }

      // Mettre à jour le pseudo si fourni
      if (nickname !== undefined) {
        await member.setNickname(nickname || null)
      }

      // Mettre à jour les rôles si fournis
      if (roles !== undefined) {
        const currentRoles = member.roles.cache.map(role => role.id).filter(id => id !== guildId) // Exclure @everyone
        const rolesToAdd = roles.filter(id => !currentRoles.includes(id))
        const rolesToRemove = currentRoles.filter(id => !roles.includes(id))

        if (rolesToAdd.length > 0) {
          await member.roles.add(rolesToAdd)
        }
        if (rolesToRemove.length > 0) {
          await member.roles.remove(rolesToRemove)
        }
      }

      reply.send({ success: true })
    } catch (error) {
      console.error('Erreur lors de la mise à jour du membre:', error)
      reply.code(500).send({ error: 'Erreur lors de la mise à jour' })
    }
  })

  // Récupérer l'historique d'activité d'un membre
  fastify.get('/activity/:memberId', async (request, reply) => {
    try {
      const { memberId } = request.params
      const guildId = request.session.user.guildId

      // Pour l'instant, retourner des données basiques
      // À étendre avec un système de logs d'activité
      const guild = fastify.discordClient.guilds.cache.get(guildId)
      const member = guild?.members.cache.get(memberId)

      if (!member) {
        return reply.code(404).send({ error: 'Membre non trouvé' })
      }

      const activity = {
        joinedAt: member.joinedAt,
        roles: member.roles.cache.map(role => ({
          id: role.id,
          name: role.name,
          color: role.color
        })),
        // À implémenter: messages récents, activité vocale, etc.
        lastActivity: null,
        messageCount: 0,
        voiceTime: 0
      }

      reply.send({ activity })
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'activité:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })
}

module.exports = effectifRoutes