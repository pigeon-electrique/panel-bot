// app/page.js
'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Home, Search, FileText, BarChart3, History, Settings, Terminal, Users, UserCheck, Shield, FileSearch } from 'lucide-react'
import axios from 'axios'

const features = [
  {
    title: "Dashboard",
    description: "Vue d'ensemble des statistiques et métriques du bot",
    icon: BarChart3,
    href: "/dashboard"
  },
  {
    title: "Gestion des Commandes",
    description: "Configuration et gestion des commandes Discord",
    icon: Terminal,
    href: "/commands"
  },
  {
    title: "Recrutement",
    description: "Système de recrutement automatisé",
    icon: Users,
    href: "/recruitment"
  },
  {
    title: "Effectif",
    description: "Gestion des membres et rôles",
    icon: UserCheck,
    href: "/effectif"
  },
  {
    title: "Audit Log",
    description: "Suivi des actions et événements",
    icon: FileSearch,
    href: "/audit"
  },
  {
    title: "Configuration",
    description: "Paramètres généraux du bot",
    icon: Settings,
    href: "/setup"
  }
]

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await axios.get('/api/auth/me', { withCredentials: true })
        // Déjà authentifié, rester sur la page
      } catch (error) {
        router.push('/login')
      }
    }

    checkAuth()
  }, [router])

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Panel Bot Discord</h1>
        <p className="text-muted-foreground text-lg">
          Gérez votre bot Discord en toute simplicité
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.href} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => router.push(feature.href)}>
            <CardHeader className="flex flex-row items-center space-y-0 pb-2">
              <feature.icon className="h-8 w-8 text-primary" />
              <CardTitle className="ml-2 text-lg">{feature.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{feature.description}</CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center">
        <p className="text-muted-foreground">
          Sélectionnez une section dans la sidebar pour commencer
        </p>
      </div>
    </div>
  )
}