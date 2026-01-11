// components/dashboard/audit-logs.js
'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { CalendarIcon, FilterIcon, RefreshCwIcon } from 'lucide-react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function AuditLogs() {
  const [logs, setLogs] = useState([])
  const [filters, setFilters] = useState({})
  const [availableFilters, setAvailableFilters] = useState({ actions: [], users: [] })
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // Charger les logs
  const loadLogs = async () => {
    try {
      setRefreshing(true)
      const queryParams = new URLSearchParams()

      if (filters.userId) queryParams.append('userId', filters.userId)
      if (filters.action) queryParams.append('action', filters.action)
      if (filters.startDate) queryParams.append('startDate', filters.startDate)
      if (filters.endDate) queryParams.append('endDate', filters.endDate)

      const response = await fetch(`/api/audit?${queryParams}`)
      if (response.ok) {
        const data = await response.json()
        setLogs(data.logs)
      }
    } catch (error) {
      console.error('Erreur lors du chargement des logs:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Charger les filtres disponibles
  const loadFilters = async () => {
    try {
      const response = await fetch('/api/audit/filters')
      if (response.ok) {
        const data = await response.json()
        setAvailableFilters(data)
      }
    } catch (error) {
      console.error('Erreur lors du chargement des filtres:', error)
    }
  }

  // Charger les données au montage
  useEffect(() => {
    loadFilters()
    loadLogs()
  }, [])

  // Recharger quand les filtres changent
  useEffect(() => {
    loadLogs()
  }, [filters])

  // Gestionnaire de changement de filtre
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value || undefined
    }))
  }

  // Formater la date
  const formatDate = (dateString) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy HH:mm:ss', { locale: fr })
    } catch {
      return dateString
    }
  }

  // Obtenir la couleur du badge selon l'action
  const getActionBadgeVariant = (action) => {
    if (action.includes('CONFIG') || action.includes('UPDATE')) return 'default'
    if (action.includes('DELETE') || action.includes('REMOVE')) return 'destructive'
    if (action.includes('CREATE') || action.includes('ADD')) return 'secondary'
    if (action.includes('LOGIN')) return 'outline'
    return 'default'
  }

  // Réinitialiser les filtres
  const resetFilters = () => {
    setFilters({})
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Logs d'Audit</CardTitle>
          <CardDescription>Chargement des logs...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FilterIcon className="h-5 w-5" />
          Logs d'Audit
        </CardTitle>
        <CardDescription>
          Historique des 30 dernières actions effectuées sur le panel
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Filtres */}
        <div className="flex flex-wrap gap-4 mb-6 p-4 bg-muted/50 rounded-lg">
          <div className="flex-1 min-w-[200px]">
            <label className="text-sm font-medium mb-1 block">Utilisateur</label>
            <Select
              value={filters.userId || ''}
              onValueChange={(value) => handleFilterChange('userId', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Tous les utilisateurs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Tous les utilisateurs</SelectItem>
                {availableFilters.users.map(user => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.username}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="text-sm font-medium mb-1 block">Action</label>
            <Select
              value={filters.action || ''}
              onValueChange={(value) => handleFilterChange('action', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Toutes les actions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Toutes les actions</SelectItem>
                {availableFilters.actions.map(action => (
                  <SelectItem key={action} value={action}>
                    {action}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex-1 min-w-[150px]">
            <label className="text-sm font-medium mb-1 block">Date début</label>
            <Input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
            />
          </div>

          <div className="flex-1 min-w-[150px]">
            <label className="text-sm font-medium mb-1 block">Date fin</label>
            <Input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
            />
          </div>

          <div className="flex items-end gap-2">
            <Button variant="outline" onClick={resetFilters}>
              Réinitialiser
            </Button>
            <Button variant="outline" onClick={loadLogs} disabled={refreshing}>
              <RefreshCwIcon className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Actualiser
            </Button>
          </div>
        </div>

        {/* Tableau des logs */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date/Heure</TableHead>
                <TableHead>Utilisateur</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Détails</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                    Aucun log trouvé
                  </TableCell>
                </TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-sm">
                      {formatDate(log.timestamp)}
                    </TableCell>
                    <TableCell className="font-medium">
                      {log.username}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getActionBadgeVariant(log.action)}>
                        {log.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {log.details && Object.keys(log.details).length > 0
                        ? JSON.stringify(log.details, null, 2)
                        : '-'
                      }
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Statistiques */}
        <div className="mt-4 text-sm text-muted-foreground">
          {logs.length} log{logs.length !== 1 ? 's' : ''} affiché{logs.length !== 1 ? 's' : ''}
        </div>
      </CardContent>
    </Card>
  )
}