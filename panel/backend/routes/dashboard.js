// routes/dashboard.js - Routes du dashboard (protégées)
const dashboardService = require('../services/dashboardService')
const jwt = require('jsonwebtoken')

async function dashboardRoutes(fastify, options) {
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

  // Route pour récupérer les statistiques
  fastify.get('/stats', async (request, reply) => {
    await authenticate(request, reply)
    const { period, start, end } = request.query
    try {
      const stats = await dashboardService.getStats(period, start, end)
      reply.send(stats)
    } catch (error) {
      reply.code(500).send({ error: 'Erreur lors de la récupération des statistiques' })
    }
  })

  // Route pour récupérer la liste des membres
  fastify.get('/members', async (request, reply) => {
    await authenticate(request, reply)
    try {
      const members = await dashboardService.getMembers()
      reply.send({ members })
    } catch (error) {
      reply.code(500).send({ error: 'Erreur lors de la récupération des membres' })
    }
  })

  // Route pour récupérer les stats d'un membre spécifique
  fastify.get('/member-stats/:memberId', async (request, reply) => {
    await authenticate(request, reply)
    const { memberId } = request.params
    const { period, start, end } = request.query
    try {
      const stats = await dashboardService.getMemberStats(memberId, period, start, end)
      reply.send(stats)
    } catch (error) {
      reply.code(500).send({ error: 'Erreur lors de la récupération des statistiques du membre' })
    }
  })
}

module.exports = dashboardRoutes