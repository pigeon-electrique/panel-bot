// routes/auth.js
const jwt = require('jsonwebtoken')
const crypto = require('crypto')

// Initialiser le client Discord
const { Client, GatewayIntentBits } = require('discord.js')
const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
})

// client.login(process.env.DISCORD_TOKEN) // Commenté pour les tests

async function authRoutes(fastify, options) {
  // Middleware d'authentification
  fastify.decorate('authenticate', async (request, reply) => {
    const token = request.cookies.token
    if (!token) {
      return reply.code(401).send({ error: 'Token manquant' })
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      request.user = decoded
    } catch (err) {
      return reply.code(403).send({ error: 'Token invalide' })
    }
  })

  // Route d'authentification Discord OAuth2
  fastify.get('/discord', async (request, reply) => {
    const state = crypto.randomBytes(16).toString('hex')
    // TODO: Stocker le state en session/cache pour vérification

    const params = new URLSearchParams({
      client_id: process.env.DISCORD_CLIENT_ID,
      redirect_uri: process.env.DISCORD_REDIRECT_URI,
      response_type: 'code',
      scope: 'identify guilds',
      state: state
    })

    reply.redirect(`https://discord.com/api/oauth2/authorize?${params}`)
  })

  // Callback OAuth2
  fastify.get('/discord/callback', async (request, reply) => {
    try {
      const { code, state } = request.query

      // Échanger le code contre un token d'accès
      const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          client_id: process.env.DISCORD_CLIENT_ID,
          client_secret: process.env.DISCORD_CLIENT_SECRET,
          grant_type: 'authorization_code',
          code: code,
          redirect_uri: process.env.DISCORD_REDIRECT_URI
        })
      })

      const tokenData = await tokenResponse.json()

      if (tokenData.error) {
        return reply.code(400).send({ error: tokenData.error_description })
      }

      // Récupérer les informations utilisateur
      const userResponse = await fetch('https://discord.com/api/users/@me', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`
        }
      })

      const user = await userResponse.json()

      // Récupérer les serveurs de l'utilisateur
      const guildsResponse = await fetch('https://discord.com/api/users/@me/guilds', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`
        }
      })

      const guilds = await guildsResponse.json()

      // Vérifier si l'utilisateur est admin dans au moins un serveur
      const adminGuilds = guilds.filter(guild => (guild.permissions & 0x8) === 0x8) // ADMINISTRATOR

      if (adminGuilds.length === 0) {
        return reply.code(403).send({ error: 'Vous devez être administrateur d\'au moins un serveur Discord' })
      }

      // Créer le JWT
      const jwtPayload = {
        id: user.id,
        username: user.username,
        discriminator: user.discriminator,
        avatar: user.avatar,
        guilds: adminGuilds,
        guildId: adminGuilds[0].id // Serveur principal
      }

      const token = jwt.sign(jwtPayload, process.env.JWT_SECRET, { expiresIn: '24h' })

      // Définir le cookie
      reply.setCookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 24 * 60 * 60 * 1000 // 24h
      })

      reply.redirect(process.env.FRONTEND_URL || 'http://localhost:3000')
    } catch (error) {
      console.error('Erreur OAuth2:', error)
      reply.code(500).send({ error: 'Erreur d\'authentification' })
    }
  })

  // Route de déconnexion
  fastify.post('/logout', async (request, reply) => {
    reply.clearCookie('token')
    reply.send({ success: true })
  })

  // Route pour vérifier l'authentification
  fastify.get('/me', async (request, reply) => {
    const token = request.cookies.token
    if (!token) return reply.code(401).send({ error: 'Non authentifié' })

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      reply.send({ user: decoded })
    } catch (err) {
      reply.code(403).send({ error: 'Token invalide' })
    }
  })
}

module.exports = authRoutes