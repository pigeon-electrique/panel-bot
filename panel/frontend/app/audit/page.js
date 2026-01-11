// app/audit/page.js
import AuditLogs from '@/components/dashboard/audit-logs'

export default function AuditPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Logs d'Audit</h1>
        <p className="text-muted-foreground">
          Historique des actions effectuées sur le panel d'administration
        </p>
      </div>

      <AuditLogs />
    </div>
  )
}