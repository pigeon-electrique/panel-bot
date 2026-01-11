// scripts/add-test-audit-logs.js - Script pour ajouter des logs d'audit de test
const AuditService = require('../services/auditService')

async function addTestLogs() {
  console.log('Ajout de logs d\'audit de test...')

  const testLogs = [
    { userId: '123456789', username: 'AdminUser', action: 'LOGIN', details: { ip: '192.168.1.1' } },
    { userId: '123456789', username: 'AdminUser', action: 'ANTI_AFK_CONFIG', details: { enabled: true, channelId: '987654321' } },
    { userId: '123456789', username: 'AdminUser', action: 'CONFIG_UPDATE', details: { category: 'recruitment', enabled: true } },
    { userId: '987654321', username: 'ModUser', action: 'LOGIN', details: { ip: '192.168.1.2' } },
    { userId: '987654321', username: 'ModUser', action: 'ANTI_AFK_MOVE', details: { targetUserId: '555666777', reason: 'Inactivité détectée' } },
    { userId: '123456789', username: 'AdminUser', action: 'LOGOUT', details: {} },
  ]

  for (const log of testLogs) {
    await AuditService.logAction(log.userId, log.username, log.action, log.details)
    console.log(`Log ajouté: ${log.action} par ${log.username}`)
  }

  console.log('Logs de test ajoutés avec succès!')
  process.exit(0)
}

addTestLogs().catch(console.error)