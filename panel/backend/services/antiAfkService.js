// services/antiAfkService.js - Service anti-AFK vocal
const fs = require('fs').promises
const path = require('path')

class AntiAfkService {
  constructor(discordClient) {
    this.discordClient = discordClient
    this.activeMembers = new Map() // userId -> { joinedAt, lastActivity, isMuted, isDeafened, channelId }
    this.afkChannelId = null
    this.checkInterval = null
    this.isRunning = false

    // Seuils configurables (en minutes)
    this.muteDeafThreshold = 20 * 60 * 1000 // 20 minutes
    this.inactiveThreshold = 10 * 60 * 1000 // 10 minutes

    this.init()
  }

  async init() {
    // Charger la configuration depuis guilds.json
    await this.loadConfig()

    // Démarrer la surveillance si activé
    if (this.afkChannelId) {
      this.startMonitoring()
    }
  }

  async loadConfig() {
    try {
      const configPath = path.join(__dirname, '../../..', 'data', 'guilds.json')
      const data = await fs.readFile(configPath, 'utf8')
      const configs = JSON.parse(data)

      // Pour chaque serveur, charger la config anti-AFK
      for (const [guildId, config] of Object.entries(configs)) {
        if (config.antiAfk?.enabled && config.antiAfk?.channelId) {
          this.afkChannelId = config.antiAfk.channelId
          break // Pour l'instant, on prend le premier serveur configuré
        }
      }
    } catch (error) {
      console.log('Configuration anti-AFK non trouvée ou invalide')
    }
  }

  async saveConfig(guildId, config) {
    try {
      const configPath = path.join(__dirname, '../../..', 'data', 'guilds.json')
      let configs = {}

      try {
        const data = await fs.readFile(configPath, 'utf8')
        configs = JSON.parse(data)
      } catch (error) {
        // Fichier n'existe pas
      }

      if (!configs[guildId]) {
        configs[guildId] = {}
      }

      configs[guildId].antiAfk = config
      await fs.writeFile(configPath, JSON.stringify(configs, null, 2))

      // Mettre à jour la config locale
      if (config.enabled && config.channelId) {
        this.afkChannelId = config.channelId
        this.startMonitoring()
      } else {
        this.stopMonitoring()
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde de la config anti-AFK:', error)
    }
  }

  startMonitoring() {
    if (this.isRunning) return

    console.log('Démarrage de la surveillance anti-AFK')
    this.isRunning = true

    // Vérifier toutes les 30 secondes
    this.checkInterval = setInterval(() => {
      this.checkAfkMembers()
    }, 30000)

    // Écouter les événements vocaux
    this.setupVoiceListeners()
  }

  stopMonitoring() {
    if (!this.isRunning) return

    console.log('Arrêt de la surveillance anti-AFK')
    this.isRunning = false

    if (this.checkInterval) {
      clearInterval(this.checkInterval)
      this.checkInterval = null
    }

    this.removeVoiceListeners()
  }

  setupVoiceListeners() {
    // Écouter les connexions vocales
    this.discordClient.on('voiceStateUpdate', (oldState, newState) => {
      this.handleVoiceStateUpdate(oldState, newState)
    })
  }

  removeVoiceListeners() {
    // Nettoyer les listeners si nécessaire
    // Note: Discord.js gère automatiquement le nettoyage
  }

  handleVoiceStateUpdate(oldState, newState) {
    const member = newState.member
    const userId = member.id
    const guild = newState.guild

    // Ignorer les bots
    if (member.user.bot) return

    // Si le membre rejoint un salon vocal
    if (!oldState.channelId && newState.channelId) {
      this.activeMembers.set(userId, {
        joinedAt: Date.now(),
        lastActivity: Date.now(),
        isMuted: newState.mute,
        isDeafened: newState.deaf,
        channelId: newState.channelId,
        guildId: guild.id
      })
    }
    // Si le membre change de salon
    else if (oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId) {
      const memberData = this.activeMembers.get(userId)
      if (memberData) {
        memberData.channelId = newState.channelId
        memberData.lastActivity = Date.now()
        memberData.isMuted = newState.mute
        memberData.isDeafened = newState.deaf
      }
    }
    // Si le membre quitte un salon vocal
    else if (oldState.channelId && !newState.channelId) {
      this.activeMembers.delete(userId)
    }
    // Mise à jour du statut mute/deaf
    else if (oldState.channelId === newState.channelId) {
      const memberData = this.activeMembers.get(userId)
      if (memberData) {
        const wasMuted = memberData.isMuted
        const wasDeafened = memberData.isDeafened

        memberData.isMuted = newState.mute
        memberData.isDeafened = newState.deaf

        // Si le statut change, mettre à jour l'activité
        if (wasMuted !== newState.mute || wasDeafened !== newState.deaf) {
          memberData.lastActivity = Date.now()
        }
      }
    }
  }

  async checkAfkMembers() {
    if (!this.afkChannelId) return

    const now = Date.now()

    for (const [userId, memberData] of this.activeMembers) {
      try {
        const guild = this.discordClient.guilds.cache.get(memberData.guildId)
        if (!guild) continue

        const member = guild.members.cache.get(userId)
        if (!member) continue

        const voiceState = member.voice
        if (!voiceState?.channelId) continue

        // Ne pas traiter les membres déjà dans le salon AFK
        if (voiceState.channelId === this.afkChannelId) continue

        const timeInChannel = now - memberData.joinedAt
        const timeSinceActivity = now - memberData.lastActivity

        let shouldMove = false
        let reason = ''

        // Condition 1: Mute + casque depuis >20 minutes
        if (memberData.isMuted && memberData.isDeafened && timeSinceActivity > this.muteDeafThreshold) {
          shouldMove = true
          reason = `Mute + casque inactif depuis ${Math.floor(timeSinceActivity / 60000)} minutes`
        }
        // Condition 2: Micro inactif >10 minutes (pas mute mais pas d'activité)
        else if (!memberData.isMuted && timeSinceActivity > this.inactiveThreshold) {
          shouldMove = true
          reason = `Micro inactif depuis ${Math.floor(timeSinceActivity / 60000)} minutes`
        }

        if (shouldMove) {
          await this.moveToAfkChannel(member, reason)
        }

      } catch (error) {
        console.error(`Erreur lors de la vérification AFK pour ${userId}:`, error)
      }
    }
  }

  async moveToAfkChannel(member, reason) {
    try {
      const guild = member.guild
      const afkChannel = guild.channels.cache.get(this.afkChannelId)

      if (!afkChannel) {
        console.error(`Salon AFK ${this.afkChannelId} introuvable`)
        return
      }

      await member.voice.setChannel(afkChannel, reason)
      console.log(`Membre ${member.user.username} déplacé vers salon AFK: ${reason}`)

      // Supprimer de la surveillance active
      this.activeMembers.delete(member.id)

    } catch (error) {
      console.error(`Erreur lors du déplacement de ${member.user.username}:`, error)
    }
  }

  // Méthodes utilitaires pour le panel d'administration
  getStats() {
    return {
      isRunning: this.isRunning,
      afkChannelId: this.afkChannelId,
      activeMembersCount: this.activeMembers.size,
      thresholds: {
        muteDeafMinutes: this.muteDeafThreshold / (60 * 1000),
        inactiveMinutes: this.inactiveThreshold / (60 * 1000)
      }
    }
  }

  getActiveMembers() {
    const members = []
    for (const [userId, data] of this.activeMembers) {
      members.push({
        userId,
        joinedAt: data.joinedAt,
        lastActivity: data.lastActivity,
        isMuted: data.isMuted,
        isDeafened: data.isDeafened,
        channelId: data.channelId,
        timeInChannel: Date.now() - data.joinedAt,
        timeSinceActivity: Date.now() - data.lastActivity
      })
    }
    return members
  }

  // Méthode pour exclure le salon AFK du calcul temps vocal
  isAfkChannel(channelId) {
    return channelId === this.afkChannelId
  }

  // Nettoyer les données au redémarrage
  cleanup() {
    this.activeMembers.clear()
    this.stopMonitoring()
  }
}

module.exports = AntiAfkService