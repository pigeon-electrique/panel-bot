// routes/setup.js - Routes de configuration
const fs = require('fs').promises
const path = require('path')

async function setupRoutes(fastify, options) {
  // Fonction pour vérifier les permissions admin
  const checkAdmin = async (request, reply) => {
    // Pour l'instant, juste vérifier que l'utilisateur est authentifié
    // TODO: Vérifier les permissions Discord réelles
    if (!request.user || !request.user.id) {
      return reply.code(401).send({ error: 'Utilisateur non authentifié' })
    }
  }

  // Récupérer la configuration actuelle
  fastify.get('/', async (request, reply) => {
    await checkAdmin(request, reply)
    try {
      const guildId = request.user.guildId || process.env.GUILD_ID
      const dataPath = path.join(__dirname, '../../..', 'data', 'guilds.json')

      let guildsData = {}
      try {
        const data = await fs.readFile(dataPath, 'utf8')
        guildsData = JSON.parse(data)
      } catch (error) {
        // Fichier n'existe pas encore
      }

      const config = guildsData[guildId] || {
        recruitment: {
          enabled: false,
          channelId: null,
          questions: [],
          autoAccept: false,
          requireInterview: false
        },
        ras: {
          enabled: false,
          channelId: null,
          historyLimit: 30
        },
        effectif: {
          enabled: false,
          trackActivity: false,
          autoRole: null
        }
      }

      reply.send({ config })
    } catch (error) {
      console.error('Erreur lors de la récupération de la config:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

// Mettre à jour la configuration
fastify.post('/', async (request, reply) => {
  await checkAdmin(request, reply)
  try {
    const { category, settings } = request.body
    const guildId = request.user.guildId || process.env.GUILD_ID
      const dataPath = path.join(__dirname, '../../..', 'data', 'guilds.json')

      let guildsData = {}
      try {
        const data = await fs.readFile(dataPath, 'utf8')
        guildsData = JSON.parse(data)
      } catch (error) {
        // Fichier n'existe pas encore
      }

      if (!guildsData[guildId]) {
        guildsData[guildId] = {}
      }

      guildsData[guildId][category] = { ...guildsData[guildId][category], ...settings }

      await fs.writeFile(dataPath, JSON.stringify(guildsData, null, 2))

      reply.send({ success: true })
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la config:', error)
      reply.code(500).send({ error: 'Erreur lors de la sauvegarde' })
    }
  })

// Récupérer les rôles (utilisé par les autres modules)
fastify.get('/roles', async (request, reply) => {
  await checkAdmin(request, reply)
  try {
      const guildId = request.user.guildId || process.env.GUILD_ID
      const guild = fastify.discordClient.guilds.cache.get(guildId)

      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const roles = []
      for (const [roleId, role] of guild.roles.cache) {
        const memberCount = guild.members.cache.filter(member =>
          member.roles.cache.has(roleId)
        ).size

        roles.push({
          id: roleId,
          name: role.name,
          color: role.color,
          position: role.position,
          permissions: role.permissions.toArray(),
          mentionable: role.mentionable,
          hoist: role.hoist,
          managed: role.managed,
          memberCount
        })
      }

      roles.sort((a, b) => b.position - a.position)

      reply.send({ roles })
    } catch (error) {
      console.error('Erreur lors de la récupération des rôles:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

// Récupérer les salons textuels
fastify.get('/channels', async (request, reply) => {
  await checkAdmin(request, reply)
  try {
    const guildId = request.user.guildId || process.env.GUILD_ID
      const guild = fastify.discordClient.guilds.cache.get(guildId)

      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const channels = guild.channels.cache
        .filter(channel => channel.type === 0) // TEXT CHANNEL
        .map(channel => ({
          id: channel.id,
          name: channel.name,
          position: channel.position
        }))
        .sort((a, b) => a.position - b.position)

      reply.send({ channels })
    } catch (error) {
      console.error('Erreur lors de la récupération des salons:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

// Tester la configuration
fastify.post('/test', async (request, reply) => {
  await checkAdmin(request, reply)
  try {
    const { category } = request.body
    const guildId = request.user.guildId || process.env.GUILD_ID
      const guild = fastify.discordClient.guilds.cache.get(guildId)

      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const dataPath = path.join(__dirname, '../../..', 'data', 'guilds.json')
      let guildsData = {}
      try {
        const data = await fs.readFile(dataPath, 'utf8')
        guildsData = JSON.parse(data)
      } catch (error) {}

      const config = guildsData[guildId] || {}
      let testResult = { success: true, message: 'Configuration valide' }

      switch (category) {
        case 'recruitment':
          if (config.recruitment?.channelId) {
            const channel = guild.channels.cache.get(config.recruitment.channelId)
            if (!channel) {
              testResult = { success: false, message: 'Salon de recrutement introuvable' }
            }
          }
          break

        case 'ras':
          if (config.ras?.channelId) {
            const channel = guild.channels.cache.get(config.ras.channelId)
            if (!channel) {
              testResult = { success: false, message: 'Salon RAS introuvable' }
            }
          }
          break

        case 'effectif':
          if (config.effectif?.autoRole) {
            const role = guild.roles.cache.get(config.effectif.autoRole)
            if (!role) {
              testResult = { success: false, message: 'Rôle automatique introuvable' }
            }
          }
          break
      }

      reply.send(testResult)
    } catch (error) {
      console.error('Erreur lors du test de configuration:', error)
      reply.code(500).send({ error: 'Erreur lors du test' })
    }
  })

}

module.exports = setupRoutes