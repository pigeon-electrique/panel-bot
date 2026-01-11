// routes/recruitment.js
const fs = require('fs').promises
const path = require('path')

async function recruitmentRoutes(fastify, options) {
  // Middleware d'authentification admin
  fastify.addHook('preHandler', fastify.authenticate)

  // Récupérer les candidatures
  fastify.get('/applications', async (request, reply) => {
    try {
      const guildId = request.session.user.guildId
      const dataPath = path.join(__dirname, '../../..', 'data', 'applications.json')

      let applications = []
      try {
        const data = await fs.readFile(dataPath, 'utf8')
        const allApplications = JSON.parse(data)
        applications = allApplications[guildId] || []
      } catch (error) {
        // Fichier n'existe pas encore
      }

      // Enrichir avec les infos des membres Discord
      const guild = fastify.discordClient.guilds.cache.get(guildId)
      const enrichedApplications = applications.map(app => {
        const member = guild?.members.cache.get(app.userId)
        return {
          ...app,
          username: member?.user?.username || 'Utilisateur inconnu',
          avatar: member?.user?.displayAvatarURL({ dynamic: true, size: 64 }),
          joinedAt: member?.joinedAt
        }
      })

      reply.send({ applications: enrichedApplications })
    } catch (error) {
      console.error('Erreur lors de la récupération des candidatures:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

  // Récupérer les statistiques de recrutement
  fastify.get('/stats', async (request, reply) => {
    try {
      const guildId = request.session.user.guildId
      const dataPath = path.join(__dirname, '../../..', 'data', 'applications.json')

      let applications = []
      try {
        const data = await fs.readFile(dataPath, 'utf8')
        const allApplications = JSON.parse(data)
        applications = allApplications[guildId] || []
      } catch (error) {}

      const now = new Date()
      const thisMonth = applications.filter(app =>
        new Date(app.createdAt).getMonth() === now.getMonth() &&
        new Date(app.createdAt).getFullYear() === now.getFullYear()
      )

      const stats = {
        total: applications.length,
        pending: applications.filter(app => app.status === 'pending').length,
        accepted: applications.filter(app => app.status === 'accepted').length,
        rejected: applications.filter(app => app.status === 'rejected').length,
        thisMonth: thisMonth.length,
        acceptanceRate: applications.length > 0 ?
          Math.round((applications.filter(app => app.status === 'accepted').length / applications.length) * 100) : 0
      }

      reply.send({ stats })
    } catch (error) {
      console.error('Erreur lors de la récupération des stats:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

  // Traiter une candidature (accepter/refuser)
  fastify.post('/applications/:applicationId', async (request, reply) => {
    try {
      const { applicationId } = request.params
      const { action, reason } = request.body // action: 'accept' ou 'reject'
      const guildId = request.session.user.guildId

      const dataPath = path.join(__dirname, '../../..', 'data', 'applications.json')

      let allApplications = {}
      try {
        const data = await fs.readFile(dataPath, 'utf8')
        allApplications = JSON.parse(data)
      } catch (error) {}

      const applications = allApplications[guildId] || []
      const applicationIndex = applications.findIndex(app => app.id === applicationId)

      if (applicationIndex === -1) {
        return reply.code(404).send({ error: 'Candidature non trouvée' })
      }

      const application = applications[applicationIndex]

      if (action === 'accept') {
        application.status = 'accepted'
        application.processedAt = new Date().toISOString()
        application.processedBy = request.session.user.id

        // Ajouter le rôle de membre si configuré
        const guild = fastify.discordClient.guilds.cache.get(guildId)
        if (guild) {
          const configPath = path.join(__dirname, '../../..', 'data', 'guilds.json')
          let config = {}
          try {
            const configData = await fs.readFile(configPath, 'utf8')
            config = JSON.parse(configData)[guildId] || {}
          } catch (error) {}

          const memberRole = config.recruitment?.memberRole
          if (memberRole) {
            try {
              const member = guild.members.cache.get(application.userId)
              if (member) {
                await member.roles.add(memberRole)
              }
            } catch (error) {
              console.error('Erreur lors de l\'ajout du rôle:', error)
            }
          }
        }
      } else if (action === 'reject') {
        application.status = 'rejected'
        application.processedAt = new Date().toISOString()
        application.processedBy = request.session.user.id
        application.rejectReason = reason
      } else {
        return reply.code(400).send({ error: 'Action invalide' })
      }

      // Sauvegarder
      allApplications[guildId] = applications
      await fs.writeFile(dataPath, JSON.stringify(allApplications, null, 2))

      reply.send({ success: true })
    } catch (error) {
      console.error('Erreur lors du traitement de la candidature:', error)
      reply.code(500).send({ error: 'Erreur lors du traitement' })
    }
  })

  // Supprimer une candidature
  fastify.delete('/applications/:applicationId', async (request, reply) => {
    try {
      const { applicationId } = request.params
      const guildId = request.session.user.guildId

      const dataPath = path.join(__dirname, '../../..', 'data', 'applications.json')

      let allApplications = {}
      try {
        const data = await fs.readFile(dataPath, 'utf8')
        allApplications = JSON.parse(data)
      } catch (error) {}

      const applications = allApplications[guildId] || []
      const filteredApplications = applications.filter(app => app.id !== applicationId)

      if (filteredApplications.length === applications.length) {
        return reply.code(404).send({ error: 'Candidature non trouvée' })
      }

      allApplications[guildId] = filteredApplications
      await fs.writeFile(dataPath, JSON.stringify(allApplications, null, 2))

      reply.send({ success: true })
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      reply.code(500).send({ error: 'Erreur lors de la suppression' })
    }
  })

  // Recherche de candidatures
  fastify.get('/search', async (request, reply) => {
    try {
      const { q, status, limit = 50 } = request.query
      const guildId = request.session.user.guildId

      const dataPath = path.join(__dirname, '../../..', 'data', 'applications.json')

      let applications = []
      try {
        const data = await fs.readFile(dataPath, 'utf8')
        const allApplications = JSON.parse(data)
        applications = allApplications[guildId] || []
      } catch (error) {}

      let filteredApplications = applications

      // Filtrer par statut
      if (status && status !== 'all') {
        filteredApplications = filteredApplications.filter(app => app.status === status)
      }

      // Rechercher par texte
      if (q) {
        const searchTerm = q.toLowerCase()
        filteredApplications = filteredApplications.filter(app =>
          app.username?.toLowerCase().includes(searchTerm) ||
          app.userId === q ||
          app.responses?.some(response =>
            response.answer?.toLowerCase().includes(searchTerm)
          )
        )
      }

      // Limiter les résultats
      filteredApplications = filteredApplications.slice(0, parseInt(limit))

      // Enrichir avec les infos Discord
      const guild = fastify.discordClient.guilds.cache.get(guildId)
      const enrichedApplications = filteredApplications.map(app => {
        const member = guild?.members.cache.get(app.userId)
        return {
          ...app,
          username: member?.user?.username || 'Utilisateur inconnu',
          avatar: member?.user?.displayAvatarURL({ dynamic: true, size: 64 }),
          joinedAt: member?.joinedAt
        }
      })

      reply.send({ applications: enrichedApplications })
    } catch (error) {
      console.error('Erreur lors de la recherche:', error)
      reply.code(500).send({ error: 'Erreur lors de la recherche' })
    }
  })

  // Export des candidatures
  fastify.get('/export', async (request, reply) => {
    try {
      const { format = 'json', status } = request.query
      const guildId = request.session.user.guildId

      const dataPath = path.join(__dirname, '../../..', 'data', 'applications.json')

      let applications = []
      try {
        const data = await fs.readFile(dataPath, 'utf8')
        const allApplications = JSON.parse(data)
        applications = allApplications[guildId] || []
      } catch (error) {}

      if (status && status !== 'all') {
        applications = applications.filter(app => app.status === status)
      }

      if (format === 'csv') {
        // Convertir en CSV
        const csvHeader = 'ID,Utilisateur,Statut,Date de création,Réponses\n'
        const csvContent = applications.map(app =>
          `"${app.id}","${app.username}","${app.status}","${app.createdAt}","${JSON.stringify(app.responses).replace(/"/g, '""')}"`
        ).join('\n')

        reply.header('Content-Type', 'text/csv')
        reply.header('Content-Disposition', 'attachment; filename="applications.csv"')
        reply.send(csvHeader + csvContent)
      } else {
        // JSON par défaut
        reply.header('Content-Type', 'application/json')
        reply.header('Content-Disposition', 'attachment; filename="applications.json"')
        reply.send(JSON.stringify(applications, null, 2))
      }
    } catch (error) {
      console.error('Erreur lors de l\'export:', error)
      reply.code(500).send({ error: 'Erreur lors de l\'export' })
    }
  })
}

module.exports = recruitmentRoutes
