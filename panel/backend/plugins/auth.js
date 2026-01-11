// plugins/auth.js - Plugin d'authentification JWT
const jwt = require('jsonwebtoken')

async function authPlugin(fastify, options) {
  // Décorateur pour vérifier JWT
  fastify.decorate('authenticate', async function (request, reply) {
    try {
      const token = request.headers.authorization?.replace('Bearer ', '')
      if (!token) {
        return reply.code(401).send({ error: 'Token manquant' })
      }
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      request.user = decoded
    } catch (err) {
      return reply.code(401).send({ error: 'Token invalide' })
    }
  })
}

module.exports = authPlugin