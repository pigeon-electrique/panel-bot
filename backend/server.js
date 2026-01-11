// backend/server.js
require('dotenv').config()
const fastify = require('fastify')({ logger: true })
const path = require('path')
const fs = require('fs')

// Enregistrer les plugins
fastify.register(require('@fastify/cors'), {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
})

fastify.register(require('@fastify/cookie'), {
  secret: process.env.COOKIE_SECRET || 'super-secret-key'
})

fastify.register(require('@fastify/static'), {
  root: path.join(__dirname, '../panel/frontend/public'),
  prefix: '/public/'
})

// Routes
fastify.register(require('./routes/auth'), { prefix: '/api/auth' })
fastify.register(require('./routes/dashboard'), { prefix: '/api/dashboard' })
fastify.register(require('./routes/embed'), { prefix: '/api/embed' })
fastify.register(require('./routes/ras'), { prefix: '/api/ras' })

// Route de santé
fastify.get('/api/health', async (request, reply) => {
  return { status: 'ok' }
})

// Démarrer le serveur
const start = async () => {
  try {
    const port = process.env.PORT || 3001
    await fastify.listen({ port, host: '0.0.0.0' })
    console.log(`🚀 Serveur démarré sur http://localhost:${port}`)
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()