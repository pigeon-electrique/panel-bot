// services/dashboardService.js - Service pour les statistiques du dashboard
const fs = require('fs').promises
const path = require('path')
const crypto = require('crypto')

class DashboardService {
  constructor() {
    this.cache = new Map()
    this.cacheDir = path.join(__dirname, '../../cache')
    this.ensureCacheDir()
  }

  async ensureCacheDir() {
    try {
      await fs.mkdir(this.cacheDir, { recursive: true })
    } catch (error) {
      console.error('Erreur lors de la création du dossier cache:', error)
    }
  }

  // Générer une clé de cache
  generateCacheKey(type, params) {
    const hash = crypto.createHash('md5')
    hash.update(JSON.stringify({ type, params }))
    return hash.digest('hex')
  }

  // Récupérer du cache ou calculer
  async getCachedData(key, fetchFunction, ttl = 300000) { // 5 minutes TTL
    const cacheFile = path.join(this.cacheDir, `${key}.json`)

    try {
      // Vérifier si le fichier cache existe et n'est pas expiré
      const stats = await fs.stat(cacheFile)
      const now = Date.now()
      const fileAge = now - stats.mtime.getTime()

      if (fileAge < ttl) {
        const cachedData = await fs.readFile(cacheFile, 'utf8')
        return JSON.parse(cachedData)
      }
    } catch (error) {
      // Fichier n'existe pas ou erreur, on continue
    }

    // Récupérer les données
    const data = await fetchFunction()

    // Sauvegarder en cache
    try {
      await fs.writeFile(cacheFile, JSON.stringify(data), 'utf8')
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du cache:', error)
    }

    return data
  }

  // Récupérer les statistiques générales
  async getStats(period = '7d', startDate, endDate) {
    const cacheKey = this.generateCacheKey('stats', { period, startDate, endDate })

    return this.getCachedData(cacheKey, async () => {
      // Simulation de données - à remplacer par de vraies données DB
      const now = new Date()
      const days = this.getPeriodDays(period, startDate, endDate)

      // Données générales
      const stats = {
        botStatus: 'En ligne',
        members: 1234,
        membersChange: 23,
        messages: 45678,
        messagesChange: 1234,
        voiceTime: 86400, // secondes
        voiceTimeChange: 7200, // secondes
        topMessageMembers: this.generateTopMembers('messages', 10),
        topVoiceMembers: this.generateTopMembers('voice', 10),
      }

      // Données pour les graphiques
      const chartData = []
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now)
        date.setDate(date.getDate() - i)
        chartData.push({
          date: date.toISOString().split('T')[0],
          messages: Math.floor(Math.random() * 1000) + 500,
          voiceTime: Math.floor(Math.random() * 3600) + 1800, // 30min à 1h30
        })
      }

      return { stats, chartData }
    })
  }

  // Récupérer la liste des membres
  async getMembers() {
    const cacheKey = this.generateCacheKey('members', {})

    return this.getCachedData(cacheKey, async () => {
      // Simulation de membres Discord
      const members = []
      for (let i = 1; i <= 100; i++) {
        members.push({
          id: `user_${i}`,
          username: `User${i}`,
          discriminator: Math.floor(Math.random() * 9999).toString().padStart(4, '0'),
          avatar: `https://cdn.discordapp.com/avatars/${i}/${Math.random().toString(36).substring(2)}.png`,
        })
      }
      return members
    })
  }

  // Récupérer les stats d'un membre spécifique
  async getMemberStats(memberId, period = '7d', startDate, endDate) {
    const cacheKey = this.generateCacheKey('memberStats', { memberId, period, startDate, endDate })

    return this.getCachedData(cacheKey, async () => {
      const days = this.getPeriodDays(period, startDate, endDate)
      const now = new Date()

      const chartData = []
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date(now)
        date.setDate(date.getDate() - i)
        chartData.push({
          date: date.toISOString().split('T')[0],
          messages: Math.floor(Math.random() * 100) + 10,
          voiceTime: Math.floor(Math.random() * 1800) + 300, // 5min à 35min
        })
      }

      return {
        memberId,
        totalMessages: chartData.reduce((sum, day) => sum + day.messages, 0),
        totalVoiceTime: chartData.reduce((sum, day) => sum + day.voiceTime, 0),
        chartData
      }
    })
  }

  // Calculer le nombre de jours pour une période
  getPeriodDays(period, startDate, endDate) {
    switch (period) {
      case '24h': return 1
      case '7d': return 7
      case '30d': return 30
      case 'custom':
        if (startDate && endDate) {
          const start = new Date(startDate)
          const end = new Date(endDate)
          return Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1
        }
        return 7
      default: return 7
    }
  }

  // Générer des membres top (simulation)
  generateTopMembers(type, count) {
    const members = []
    for (let i = 0; i < count; i++) {
      members.push({
        id: `user_${i + 1}`,
        username: `TopUser${i + 1}`,
        discriminator: Math.floor(Math.random() * 9999).toString().padStart(4, '0'),
        avatar: `https://cdn.discordapp.com/avatars/${i + 1}/${Math.random().toString(36).substring(2)}.png`,
        messages: type === 'messages' ? Math.floor(Math.random() * 1000) + 500 : undefined,
        voiceTime: type === 'voice' ? Math.floor(Math.random() * 36000) + 18000 : undefined, // 5h à 15h
      })
    }
    return members
  }
}

module.exports = new DashboardService()