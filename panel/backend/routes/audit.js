// routes/audit.js - Routes pour les logs d'audit
const auditService = require('../services/auditService')
const jwt = require('jsonwebtoken')

async function auditRoutes(fastify, options) {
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

  // Récupérer les logs d'audit
  fastify.get('/', async (request, reply) => {
    await authenticate(request, reply)

    try {
      const { userId, action, startDate, endDate } = request.query
      const filter = {}

      if (userId) filter.userId = userId
      if (action) filter.action = action
      if (startDate) filter.startDate = startDate
      if (endDate) filter.endDate = endDate

      const logs = auditService.getLogs(filter)
      reply.send({ logs })
    } catch (error) {
      console.error('Erreur lors de la récupération des logs d\'audit:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

  // Récupérer les filtres disponibles (actions et utilisateurs)
  fastify.get('/filters', async (request, reply) => {
    await authenticate(request, reply)

    try {
      const actions = auditService.getUniqueActions()
      const users = auditService.getUniqueUsers()

      reply.send({ actions, users })
    } catch (error) {
      console.error('Erreur lors de la récupération des filtres:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })

  // Ajouter un log d'audit (pour usage interne)
  fastify.post('/', async (request, reply) => {
    await authenticate(request, reply)

    try {
      const { action, details } = request.body
      const { id: userId, username } = request.user

      await auditService.logAction(userId, username, action, details)
      reply.send({ success: true })
    } catch (error) {
      console.error('Erreur lors de l\'ajout du log d\'audit:', error)
      reply.code(500).send({ error: 'Erreur interne du serveur' })
    }
  })
}

module.exports = auditRoutes