// services/authService.js - Service d'authentification
const jwt = require('jsonwebtoken')
const DiscordOAuth2 = require('discord-oauth2')
require('dotenv').config()

// Store states en mémoire (en prod, utiliser Redis)
const states = new Map()

class AuthService {
  constructor() {
    this.oauth = new DiscordOAuth2({
      clientId: process.env.DISCORD_CLIENT_ID,
      clientSecret: process.env.DISCORD_CLIENT_SECRET,
      redirectUri: process.env.DISCORD_REDIRECT_URI,
    })
  }

  // Générer URL OAuth
  getAuthUrl() {
    const state = this.generateState()
    // Stocker le state avec timestamp pour validation (5 min expiry)
    states.set(state, { timestamp: Date.now(), expires: Date.now() + 5 * 60 * 1000 })
    return this.oauth.generateAuthUrl({
      scope: ['identify', 'guilds'],
      state,
    })
  }

  // Générer un state aléatoire pour sécurité
  generateState() {
    return require('crypto').randomBytes(16).toString('hex')
  }

  // Valider le state
  validateState(state) {
    const stateData = states.get(state)
    if (!stateData) {
      return { valid: false, error: 'État non trouvé' }
    }
    if (Date.now() > stateData.expires) {
      states.delete(state)
      return { valid: false, error: 'État expiré' }
    }
    states.delete(state)
    return { valid: true }
  }

  // Traiter callback OAuth
  async handleCallback(code, state) {
    try {
      // Valider le state
      const stateValidation = this.validateState(state)
      if (!stateValidation.valid) {
        throw new Error(stateValidation.error)
      }

      // Échanger le code contre un token
      const tokenData = await this.oauth.tokenRequest({
        code,
        scope: 'identify guilds',
        grantType: 'authorization_code',
      })

      // Obtenir les infos utilisateur
      const user = await this.oauth.getUser(tokenData.access_token)
      const guilds = await this.oauth.getUserGuilds(tokenData.access_token)

      // Vérifier si admin sur le serveur du bot
      const botGuildId = process.env.GUILD_ID
      const isAdmin = guilds.some(guild =>
        guild.id === botGuildId &&
        (guild.permissions & 0x8) === 0x8 // ADMINISTRATOR permission
      )

      if (!isAdmin) {
        throw new Error('Utilisateur non administrateur du serveur')
      }

      // Créer ou mettre à jour l'utilisateur en DB
      const userData = {
        discord_id: user.id,
        username: user.username,
        avatar: user.avatar,
        guilds: JSON.stringify(guilds),
      }

      // Ici, insérer en DB (utiliser le modèle User)
      // const dbUser = await User.findOrCreate(userData)

      // Générer JWT
      const token = this.generateToken({
        id: user.id,
        username: user.username,
        avatar: user.avatar,
        guilds: guilds.map(g => g.id),
      })

      return { user, token }
    } catch (error) {
      throw new Error('Erreur lors de l\'authentification: ' + error.message)
    }
  }

  // Générer JWT
  generateToken(payload) {
    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h'
    })
  }

  // Vérifier JWT (pour middleware)
  verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET)
    } catch (error) {
      return null
    }
  }
}

module.exports = new AuthService()