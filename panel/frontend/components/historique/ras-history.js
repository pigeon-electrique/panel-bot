// components/historique/ras-history.js
"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RasStats } from "./ras-stats"
import { TopMembers } from "./top-members"
import { RasChart } from "./ras-chart"
import { PeriodSelector } from "./period-selector"
import { MemberManagement } from "./member-management"
import { BarChart3, Users, Settings, Loader2 } from "lucide-react"
import axios from "axios"

export function RasHistory() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('24h')
  const [customRange, setCustomRange] = useState({
    start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  })
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    loadData()
  }, [period, customRange])

  const loadData = async () => {
    try {
      setLoading(true)
      const params = period === 'custom'
        ? { start: customRange.start, end: customRange.end }
        : { period }

      const response = await axios.get('/api/ras/history', {
        params,
        withCredentials: true
      })
      setData(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement des données RAS:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleResetMember = async (memberId) => {
    if (!confirm('Êtes-vous sûr de vouloir reset le compteur RAS de ce membre ?')) return

    try {
      await axios.post('/api/ras/reset', { memberId }, { withCredentials: true })
      await loadData() // Recharger les données
      alert('Compteur RAS reset avec succès')
    } catch (error) {
      console.error('Erreur lors du reset:', error)
      alert('Erreur lors du reset du compteur')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement des données RAS...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Historique RAS</h1>
          <p className="text-muted-foreground">
            Suivez l'activité des rondes RAS et gérez les compteurs des membres
          </p>
        </div>
        <Button onClick={loadData} variant="outline">
          Actualiser
        </Button>
      </div>

      <PeriodSelector
        period={period}
        onPeriodChange={setPeriod}
        customRange={customRange}
        onCustomRangeChange={setCustomRange}
      />

      <RasStats stats={data?.stats} period={period} />

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Vue d'ensemble
          </TabsTrigger>
          <TabsTrigger value="members" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Membres
          </TabsTrigger>
          <TabsTrigger value="management" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Gestion
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <RasChart
              data={data?.chartData}
              period={period}
              type="line"
            />
            <RasChart
              data={data?.chartData}
              period={period}
              type="bar"
            />
          </div>
        </TabsContent>

        <TabsContent value="members" className="space-y-4">
          <TopMembers
            members={data?.topMembers}
            period={period}
          />
        </TabsContent>

        <TabsContent value="management" className="space-y-4">
          <MemberManagement
            members={data?.allMembers}
            onResetMember={handleResetMember}
            onSearchChange={setSearchTerm}
            searchTerm={searchTerm}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}