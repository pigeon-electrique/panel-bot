// routes/auth.js - Routes d'authentification
const authService = require('../services/authService')
const jwt = require('jsonwebtoken')

async function authRoutes(fastify, options) {
  // Route pour initier OAuth Discord
  fastify.get('/login', async (request, reply) => {
    try {
      const authUrl = authService.getAuthUrl()
      reply.redirect(authUrl)
    } catch (error) {
      fastify.log.error(error)
      reply.code(500).send({ error: 'Erreur lors de la génération de l\'URL OAuth' })
    }
  })

  // Callback OAuth Discord
  fastify.get('/callback', async (request, reply) => {
    const { code, state } = request.query

    if (!code) {
      fastify.log.warn('Code manquant dans callback OAuth')
      return reply.code(400).send({ error: 'Code manquant' })
    }

    try {
      fastify.log.info(`Traitement callback OAuth avec code: ${code.substring(0, 10)}...`)
      const result = await authService.handleCallback(code, state)
      
      // Stocker le JWT dans un cookie sécurisé
      reply.setCookie('token', result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // https seulement en prod
        sameSite: 'lax', // Permet les redirects depuis Discord
        maxAge: 60 * 60 * 1000, // 1 heure
        path: '/'
      })

      fastify.log.info(`Authentification réussie pour: ${result.user.username}`)
      
      // Rediriger vers le dashboard
      reply.redirect('/dashboard')
    } catch (error) {
      fastify.log.error(`Erreur callback OAuth: ${error.message}`)
      // Rediriger vers login avec message d'erreur
      reply.redirect(`/login?error=${encodeURIComponent(error.message)}`)
    }
  })

  // Logout
  fastify.post('/logout', async (request, reply) => {
    reply.clearCookie('token', { path: '/' })
    reply.send({ message: 'Déconnexion réussie' })
  })

  // Vérifier le token / Obtenir les infos utilisateur
  fastify.get('/me', async (request, reply) => {
    try {
      // Essayer d'obtenir le token depuis:
      // 1. Cookie (préféré pour le frontend)
      // 2. Header Authorization (pour les API externes)
      const token = request.cookies.token || 
                    request.headers.authorization?.replace('Bearer ', '')

      if (!token) {
        return reply.code(401).send({ error: 'Non authentifié' })
      }

      const decoded = authService.verifyToken(token)
      if (!decoded) {
        return reply.code(401).send({ error: 'Token invalide ou expiré' })
      }

      reply.send({ 
        user: {
          id: decoded.id,
          username: decoded.username,
          avatar: decoded.avatar,
          guilds: decoded.guilds
        }
      })
    } catch (error) {
      fastify.log.error(`Erreur /me: ${error.message}`)
      return reply.code(401).send({ error: 'Erreur authentification' })
    }
  })

  // Refresh token (optionnel - pour prolonger la session)
  fastify.post('/refresh', async (request, reply) => {
    try {
      const token = request.cookies.token
      if (!token) {
        return reply.code(401).send({ error: 'Token manquant' })
      }

      const decoded = authService.verifyToken(token)
      if (!decoded) {
        return reply.code(401).send({ error: 'Token invalide' })
      }

      // Générer un nouveau token
      const newToken = authService.generateToken({
        id: decoded.id,
        username: decoded.username,
        avatar: decoded.avatar,
        guilds: decoded.guilds
      })

      reply.setCookie('token', newToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 1000, // 1 heure
        path: '/'
      })

      reply.send({ message: 'Token rafraîchi' })
    } catch (error) {
      fastify.log.error(`Erreur refresh: ${error.message}`)
      return reply.code(401).send({ error: 'Erreur refresh token' })
    }
  })
}

module.exports = authRoutes