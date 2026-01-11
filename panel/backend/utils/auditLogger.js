// utils/auditLogger.js - Utilitaire pour logger les actions d'audit
const auditService = require('../services/auditService')

class AuditLogger {
  // Logger une action
  static async log(request, action, details = {}) {
    try {
      if (!request.user) return // Pas d'utilisateur authentifié

      const { id: userId, username } = request.user
      await auditService.logAction(userId, username, action, details)
    } catch (error) {
      console.error('Erreur lors du logging d\'audit:', error)
    }
  }

  // Actions prédéfinies
  static async logLogin(request, details = {}) {
    await this.log(request, 'LOGIN', details)
  }

  static async logLogout(request, details = {}) {
    await this.log(request, 'LOGOUT', details)
  }

  static async logConfigUpdate(request, category, details = {}) {
    await this.log(request, 'CONFIG_UPDATE', { category, ...details })
  }

  static async logUserAction(request, action, details = {}) {
    await this.log(request, action, details)
  }

  static async logAntiAfkConfig(request, details = {}) {
    await this.log(request, 'ANTI_AFK_CONFIG', details)
  }

  static async logAntiAfkMove(request, details = {}) {
    await this.log(request, 'ANTI_AFK_MOVE', details)
  }

  static async logRecruitmentAction(request, action, details = {}) {
    await this.log(request, `RECRUITMENT_${action.toUpperCase()}`, details)
  }

  static async logRoleAction(request, action, details = {}) {
    await this.log(request, `ROLE_${action.toUpperCase()}`, details)
  }
}

module.exports = AuditLogger