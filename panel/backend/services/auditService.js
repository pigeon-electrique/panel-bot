// services/auditService.js - Service de gestion des logs d'audit
const fs = require('fs').promises
const path = require('path')

class AuditService {
  constructor() {
    this.logs = []
    this.maxLogs = 30
    this.logFile = path.join(__dirname, '../../..', 'data', 'audit-logs.json')
    this.init()
  }

  async init() {
    try {
      // Créer le dossier data s'il n'existe pas
      const dataDir = path.dirname(this.logFile)
      await fs.mkdir(dataDir, { recursive: true })

      await this.loadLogs()
    } catch (error) {
      console.log('Fichier de logs d\'audit non trouvé, création d\'un nouveau fichier')
      this.logs = []
    }
  }

  async loadLogs() {
    try {
      const data = await fs.readFile(this.logFile, 'utf8')
      this.logs = JSON.parse(data)
      // Garder seulement les 30 derniers logs
      if (this.logs.length > this.maxLogs) {
        this.logs = this.logs.slice(-this.maxLogs)
        await this.saveLogs()
      }
    } catch (error) {
      throw error
    }
  }

  async saveLogs() {
    try {
      await fs.writeFile(this.logFile, JSON.stringify(this.logs, null, 2))
    } catch (error) {
      console.error('Erreur lors de la sauvegarde des logs d\'audit:', error)
    }
  }

  // Ajouter un log d'audit
  async logAction(userId, username, action, details = {}) {
    const logEntry = {
      id: Date.now().toString(),
      userId,
      username,
      action,
      details,
      timestamp: new Date().toISOString()
    }

    this.logs.push(logEntry)

    // Garder seulement les 30 derniers logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs)
    }

    await this.saveLogs()
  }

  // Récupérer les logs (avec possibilité de filtrage)
  getLogs(filter = {}) {
    let filteredLogs = [...this.logs]

    // Filtrage par utilisateur
    if (filter.userId) {
      filteredLogs = filteredLogs.filter(log => log.userId === filter.userId)
    }

    // Filtrage par action
    if (filter.action) {
      filteredLogs = filteredLogs.filter(log => log.action === filter.action)
    }

    // Filtrage par date
    if (filter.startDate) {
      filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) >= new Date(filter.startDate))
    }
    if (filter.endDate) {
      filteredLogs = filteredLogs.filter(log => new Date(log.timestamp) <= new Date(filter.endDate))
    }

    // Tri par date décroissante (plus récent en premier)
    filteredLogs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

    return filteredLogs
  }

  // Récupérer les actions uniques pour le filtrage
  getUniqueActions() {
    const actions = [...new Set(this.logs.map(log => log.action))]
    return actions.sort()
  }

  // Récupérer les utilisateurs uniques pour le filtrage
  getUniqueUsers() {
    const users = [...new Set(this.logs.map(log => ({ id: log.userId, username: log.username })))]
    return users.sort((a, b) => a.username.localeCompare(b.username))
  }

  // Nettoyer les anciens logs (garder seulement les 30 derniers)
  async cleanup() {
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs)
      await this.saveLogs()
    }
  }
}

module.exports = new AuditService()