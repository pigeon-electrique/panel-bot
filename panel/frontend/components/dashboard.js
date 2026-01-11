// components/dashboard.js
"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SetupManager } from "./gestion/setup-manager"
import { CommandsList } from "./gestion/commands-list"
import { RecruitmentManager } from "./gestion/recruitment-manager"
import { EffectifManager } from "./gestion/effectif-manager"
import { RolesManager } from "./gestion/roles-manager"
import { RasHistory } from "./historique/ras-history"
import { StatsCards } from "./dashboard/stats-cards"
import { StatsChart } from "./dashboard/stats-chart"
import { TopMembers } from "./dashboard/top-members"
import { Settings, Users, MessageSquare, Mic, BarChart3, Shield, FileText, UserPlus, Loader2 } from "lucide-react"
import axios from "axios"

export function Dashboard() {
  const [activeTab, setActiveTab] = useState("overview")
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardStats()
  }, [])

  const loadDashboardStats = async () => {
    try {
      const response = await axios.get('/api/dashboard/stats', { withCredentials: true })
      setStats(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement des stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement du dashboard...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Administrateur</h1>
          <p className="text-muted-foreground">
            Gérez votre serveur Discord de manière centralisée
          </p>
        </div>
        <Button onClick={loadDashboardStats}>
          Actualiser
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Vue d'ensemble
          </TabsTrigger>
          <TabsTrigger value="setup" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Configuration
          </TabsTrigger>
          <TabsTrigger value="commands" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Commandes
          </TabsTrigger>
          <TabsTrigger value="recruitment" className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Recrutement
          </TabsTrigger>
          <TabsTrigger value="effectif" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Effectifs
          </TabsTrigger>
          <TabsTrigger value="roles" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Rôles
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Statistiques principales */}
          {stats && <StatsCards stats={stats.stats} />}

          {/* Graphiques */}
          <div className="grid gap-6 md:grid-cols-2">
            {stats && <StatsChart data={stats.chartData} />}
            <TopMembers />
          </div>

          {/* Historique RAS récent */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Historique RAS récent
              </CardTitle>
              <CardDescription>
                Dernières activités RAS du serveur
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RasHistory limit={5} showHeader={false} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="setup">
          <SetupManager />
        </TabsContent>

        <TabsContent value="commands">
          <CommandsList />
        </TabsContent>

        <TabsContent value="recruitment">
          <RecruitmentManager />
        </TabsContent>

        <TabsContent value="effectif">
          <EffectifManager />
        </TabsContent>

        <TabsContent value="roles">
          <RolesManager />
        </TabsContent>
      </Tabs>
    </div>
  )
}