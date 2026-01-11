// routes/dashboard.js

// Données mockées pour le dashboard
const mockStats = {
  totalMembers: 1250,
  activeMembers: 890,
  totalMessages: 15420,
  newMembersToday: 12,
  topChannels: [
    { name: 'général', messages: 2340 },
    { name: 'off-topic', messages: 1890 },
    { name: 'musique', messages: 1456 },
    { name: 'jeux', messages: 1234 },
    { name: 'programmation', messages: 987 }
  ],
  memberGrowth: [
    { date: '2024-01-01', count: 1000 },
    { date: '2024-01-02', count: 1012 },
    { date: '2024-01-03', count: 1025 },
    { date: '2024-01-04', count: 1038 },
    { date: '2024-01-05', count: 1050 },
    { date: '2024-01-06', count: 1065 },
    { date: '2024-01-07', count: 1080 }
  ],
  messageActivity: [
    { hour: '00', count: 45 },
    { hour: '06', count: 23 },
    { hour: '12', count: 156 },
    { hour: '18', count: 234 },
    { hour: '21', count: 189 },
    { hour: '23', count: 67 }
  ]
}

async function dashboardRoutes(fastify, options) {
  // Route pour les statistiques générales
  fastify.get('/stats', {
    preHandler: fastify.authenticate
  }, async (request, reply) => {
    try {
      // TODO: Récupérer les vraies données depuis la base de données/Discord API
      reply.send(mockStats)
    } catch (error) {
      console.error('Erreur lors de la récupération des stats:', error)
      reply.code(500).send({ error: 'Erreur serveur' })
    }
  })

  // Route pour les statistiques avec période
  fastify.get('/stats/:period', {
    preHandler: fastify.authenticate
  }, async (request, reply) => {
    try {
      const { period } = request.params
      // TODO: Filtrer les données selon la période (day, week, month)
      reply.send(mockStats)
    } catch (error) {
      console.error('Erreur lors de la récupération des stats:', error)
      reply.code(500).send({ error: 'Erreur serveur' })
    }
  })

  // Route pour les membres inactifs
  fastify.get('/inactive-members', {
    preHandler: fastify.authenticate
  }, async (request, reply) => {
    try {
      // TODO: Récupérer les membres inactifs depuis la base de données
      const inactiveMembers = [
        { id: '1', username: 'User1', lastActivity: '2024-01-01', daysInactive: 7 },
        { id: '2', username: 'User2', lastActivity: '2024-01-02', daysInactive: 6 },
        { id: '3', username: 'User3', lastActivity: '2024-01-03', daysInactive: 5 }
      ]
      reply.send({ members: inactiveMembers })
    } catch (error) {
      console.error('Erreur lors de la récupération des membres inactifs:', error)
      reply.code(500).send({ error: 'Erreur serveur' })
    }
  })

  // Route pour les recrutements
  fastify.get('/recruitments', {
    preHandler: fastify.authenticate
  }, async (request, reply) => {
    try {
      // TODO: Récupérer les données de recrutement
      const recruitments = [
        { id: '1', name: 'Recrutement Modérateurs', status: 'active', applicants: 5 },
        { id: '2', name: 'Recrutement Eventeurs', status: 'closed', applicants: 12 }
      ]
      reply.send({ recruitments })
    } catch (error) {
      console.error('Erreur lors de la récupération des recrutements:', error)
      reply.code(500).send({ error: 'Erreur serveur' })
    }
  })
}

module.exports = dashboardRoutes