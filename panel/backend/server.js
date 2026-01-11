// server.js - Serveur Fastify principal
require('dotenv').config()
const fastify = require('fastify')({ logger: true })

// Enregistrer les plugins
fastify.register(require('@fastify/cors'), {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
})
fastify.register(require('@fastify/cookie'))
fastify.register(require('./plugins/auth'))

// Initialiser le service anti-AFK
const AntiAfkService = require('./services/antiAfkService')
fastify.decorate('antiAfkService', new AntiAfkService(fastify.discordClient))

// Enregistrer les routes
fastify.register(require('./routes/auth'), { prefix: '/api/auth' })
fastify.register(require('./routes/dashboard'), { prefix: '/api/dashboard' })
fastify.register(require('./routes/stats'), { prefix: '/api/stats' })
fastify.register(require('./routes/embed'), { prefix: '/api/embed' })
// fastify.register(require('./routes/setup'), { prefix: '/api/setup' })
// fastify.register(require('./routes/recruitment'), { prefix: '/api/recruitment' })
// fastify.register(require('./routes/effectif'), { prefix: '/api/effectif' })
// fastify.register(require('./routes/roles'), { prefix: '/api/setup/roles' })
fastify.register(require('./routes/antiAfk'), { prefix: '/api/anti-afk' })
fastify.register(require('./routes/audit'), { prefix: '/api/audit' })

// Servir le frontend buildé (production)
const path = require('path')
const fs = require('fs')

const frontendPath = path.join(__dirname, '../frontend/out')

// Servir les fichiers statiques (_next, public, etc)
fastify.register(require('@fastify/static'), {
  root: frontendPath,
  prefix: '/',
  constraints: {}
})

// Fallback pour les routes SPA Next.js
fastify.setNotFoundHandler(async (request, reply) => {
  try {
    // Vérifier si c'est une route API
    if (request.url.startsWith('/api/')) {
      return reply.code(404).send({ error: 'Route API non trouvée' })
    }

    // Servir index.html pour les routes frontend (SPA routing)
    const indexPath = path.join(frontendPath, 'index.html')
    if (fs.existsSync(indexPath)) {
      const indexContent = fs.readFileSync(indexPath, 'utf8')
      return reply.type('text/html').send(indexContent)
    }
    
    reply.code(404).send({ error: 'Page non trouvée' })
  } catch (error) {
    fastify.log.error(error)
    reply.code(500).send({ error: 'Erreur serveur' })
  }
})

// Route de santé
fastify.get('/health', async (request, reply) => {
  return { status: 'ok' }
})

// Démarrer le serveur
const start = async () => {
  try {
    await fastify.listen({ port: process.env.PORT || 3000, host: '0.0.0.0' })
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

// Gestionnaire d'arrêt propre
const gracefulShutdown = () => {
  console.log('Arrêt du serveur en cours...')
  if (fastify.antiAfkService) {
    fastify.antiAfkService.cleanup()
  }
  process.exit(0)
}

process.on('SIGINT', gracefulShutdown)
process.on('SIGTERM', gracefulShutdown)

start()