// routes/roles.js
const fs = require('fs').promises
const path = require('path')

async function rolesRoutes(fastify, options) {
  // Middleware d'authentification admin
  fastify.addHook('preHandler', fastify.authenticate)

  // Récupérer tous les rôles du serveur
  fastify.get('/', async (request, reply) => {
    try {
      const guildId = request.session.user.guildId
      const guild = fastify.discordClient.guilds.cache.get(guildId)

      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const roles = []
      for (const [roleId, role] of guild.roles.cache) {
        // Compter les membres ayant ce rôle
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

      // Trier par position (du plus haut au plus bas)
      roles.sort((a, b) => b.position - a.position)

      reply.send({ roles })
    } catch (error) {
      console.error('Erreur lors de la récupération des rôles:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

  // Créer un nouveau rôle
  fastify.post('/', async (request, reply) => {
    try {
      const { name, color, mentionable, hoist, permissions } = request.body
      const guildId = request.session.user.guildId

      const guild = fastify.discordClient.guilds.cache.get(guildId)
      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      // Créer le rôle
      const role = await guild.roles.create({
        name,
        color,
        mentionable: mentionable || false,
        hoist: hoist || false,
        permissions: permissions || []
      })

      reply.send({
        role: {
          id: role.id,
          name: role.name,
          color: role.color,
          position: role.position,
          permissions: role.permissions.toArray(),
          mentionable: role.mentionable,
          hoist: role.hoist,
          managed: role.managed,
          memberCount: 0
        }
      })
    } catch (error) {
      console.error('Erreur lors de la création du rôle:', error)
      reply.code(500).send({ error: 'Erreur lors de la création du rôle' })
    }
  })

  // Mettre à jour un rôle
  fastify.put('/:roleId', async (request, reply) => {
    try {
      const { roleId } = request.params
      const { name, color, mentionable, hoist, permissions } = request.body
      const guildId = request.session.user.guildId

      const guild = fastify.discordClient.guilds.cache.get(guildId)
      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const role = guild.roles.cache.get(roleId)
      if (!role) {
        return reply.code(404).send({ error: 'Rôle non trouvé' })
      }

      if (role.managed) {
        return reply.code(400).send({ error: 'Impossible de modifier un rôle géré' })
      }

      // Mettre à jour le rôle
      await role.edit({
        name,
        color,
        mentionable,
        hoist,
        permissions
      })

      reply.send({ success: true })
    } catch (error) {
      console.error('Erreur lors de la mise à jour du rôle:', error)
      reply.code(500).send({ error: 'Erreur lors de la mise à jour du rôle' })
    }
  })

  // Supprimer un rôle
  fastify.delete('/:roleId', async (request, reply) => {
    try {
      const { roleId } = request.params
      const guildId = request.session.user.guildId

      const guild = fastify.discordClient.guilds.cache.get(guildId)
      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const role = guild.roles.cache.get(roleId)
      if (!role) {
        return reply.code(404).send({ error: 'Rôle non trouvé' })
      }

      if (role.managed) {
        return reply.code(400).send({ error: 'Impossible de supprimer un rôle géré' })
      }

      if (role.id === guildId) {
        return reply.code(400).send({ error: 'Impossible de supprimer le rôle @everyone' })
      }

      await role.delete()

      reply.send({ success: true })
    } catch (error) {
      console.error('Erreur lors de la suppression du rôle:', error)
      reply.code(500).send({ error: 'Erreur lors de la suppression du rôle' })
    }
  })

  // Modifier la position d'un rôle
  fastify.patch('/:roleId/position', async (request, reply) => {
    try {
      const { roleId } = request.params
      const { position } = request.body
      const guildId = request.session.user.guildId

      const guild = fastify.discordClient.guilds.cache.get(guildId)
      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const role = guild.roles.cache.get(roleId)
      if (!role) {
        return reply.code(404).send({ error: 'Rôle non trouvé' })
      }

      if (role.managed) {
        return reply.code(400).send({ error: 'Impossible de modifier la position d\'un rôle géré' })
      }

      await role.setPosition(position)

      reply.send({ success: true })
    } catch (error) {
      console.error('Erreur lors de la modification de la position:', error)
      reply.code(500).send({ error: 'Erreur lors de la modification de la position' })
    }
  })

  // Récupérer les membres d'un rôle spécifique
  fastify.get('/:roleId/members', async (request, reply) => {
    try {
      const { roleId } = request.params
      const guildId = request.session.user.guildId

      const guild = fastify.discordClient.guilds.cache.get(guildId)
      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const members = guild.members.cache
        .filter(member => member.roles.cache.has(roleId))
        .map(member => ({
          userId: member.id,
          username: member.user.username,
          nickname: member.nickname,
          avatar: member.user.displayAvatarURL({ dynamic: true, size: 64 }),
          joinedAt: member.joinedAt
        }))

      reply.send({ members })
    } catch (error) {
      console.error('Erreur lors de la récupération des membres du rôle:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

  // Assigner/retirer un rôle à plusieurs membres
  fastify.post('/bulk-assign', async (request, reply) => {
    try {
      const { roleId, memberIds, action } = request.body // action: 'add' ou 'remove'
      const guildId = request.session.user.guildId

      const guild = fastify.discordClient.guilds.cache.get(guildId)
      if (!guild) {
        return reply.code(404).send({ error: 'Serveur non trouvé' })
      }

      const role = guild.roles.cache.get(roleId)
      if (!role) {
        return reply.code(404).send({ error: 'Rôle non trouvé' })
      }

      const results = []
      for (const memberId of memberIds) {
        try {
          const member = guild.members.cache.get(memberId)
          if (member) {
            if (action === 'add') {
              await member.roles.add(role)
            } else if (action === 'remove') {
              await member.roles.remove(role)
            }
            results.push({ memberId, success: true })
          } else {
            results.push({ memberId, success: false, error: 'Membre non trouvé' })
          }
        } catch (error) {
          results.push({ memberId, success: false, error: error.message })
        }
      }

      reply.send({ results })
    } catch (error) {
      console.error('Erreur lors de l\'assignation en masse:', error)
      reply.code(500).send({ error: 'Erreur lors de l\'assignation en masse' })
    }
  })
}

module.exports = rolesRoutes