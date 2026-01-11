// components/gestion/commands-list.js
"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Command, Shield, Users, Settings, BarChart3, Loader2 } from "lucide-react"
import axios from "axios"

const commandCategories = {
  setup: {
    name: "Configuration",
    icon: Settings,
    color: "bg-blue-500",
    commands: [
      {
        name: "setup",
        description: "Configure les salons et rôles principaux du bot",
        usage: "/setup historique:#logs logs:#bot-logs inactivite:#inactifs salon_retour_inactif:#retour role_inactif:@Inactif",
        permissions: "Administrateur",
        category: "setup"
      },
      {
        name: "rsetup",
        description: "Configure le système de recrutement",
        usage: "/rsetup",
        permissions: "Gérer le serveur",
        category: "recrutement"
      }
    ]
  },
  recrutement: {
    name: "Recrutement",
    icon: Users,
    color: "bg-green-500",
    commands: [
      {
        name: "recrutement",
        description: "Publie le message de recrutement avec bouton",
        usage: "/recrutement",
        permissions: "Gérer le serveur",
        category: "recrutement"
      },
      {
        name: "rcount",
        description: "Affiche le nombre de candidatures en cours",
        usage: "/rcount",
        permissions: "Gérer le serveur",
        category: "recrutement"
      },
      {
        name: "rstats",
        description: "Affiche les statistiques de recrutement",
        usage: "/rstats",
        permissions: "Gérer le serveur",
        category: "recrutement"
      },
      {
        name: "rview",
        description: "Affiche la liste des candidatures",
        usage: "/rview",
        permissions: "Gérer le serveur",
        category: "recrutement"
      }
    ]
  },
  effectif: {
    name: "Effectif",
    icon: BarChart3,
    color: "bg-purple-500",
    commands: [
      {
        name: "effectif",
        description: "Gère les rôles et pseudos des membres",
        usage: "/effectif setup ou /effectif add @user [Hooligan] Pseudo",
        permissions: "Gérer les rôles",
        category: "effectif"
      },
      {
        name: "pseudo",
        description: "Change le pseudo d'un membre",
        usage: "/pseudo @user NouveauPseudo",
        permissions: "Gérer les pseudos",
        category: "effectif"
      },
      {
        name: "topras",
        description: "Affiche le top des membres RAS",
        usage: "/topras",
        permissions: "Tout le monde",
        category: "effectif"
      }
    ]
  },
  moderation: {
    name: "Modération",
    icon: Shield,
    color: "bg-red-500",
    commands: [
      {
        name: "inactif",
        description: "Marque un membre comme inactif",
        usage: "/inactif @user",
        permissions: "Modérateur",
        category: "moderation"
      },
      {
        name: "reset",
        description: "Reset les données d'un membre",
        usage: "/reset @user",
        permissions: "Administrateur",
        category: "moderation"
      }
    ]
  },
  ras: {
    name: "RAS",
    icon: Command,
    color: "bg-orange-500",
    commands: [
      {
        name: "ronde",
        description: "Effectue une ronde RAS (utiliser les boutons)",
        usage: "Boutons interactifs",
        permissions: "Tout le monde",
        category: "ras"
      }
    ]
  }
}

export function CommandsList() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const filteredCommands = React.useMemo(() => {
    let commands = []

    if (selectedCategory === "all") {
      Object.values(commandCategories).forEach(category => {
        commands.push(...category.commands)
      })
    } else {
      commands = commandCategories[selectedCategory]?.commands || []
    }

    if (searchTerm) {
      commands = commands.filter(cmd =>
        cmd.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cmd.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    return commands
  }, [searchTerm, selectedCategory])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Liste des Commandes</h1>
          <p className="text-muted-foreground">
            Découvrez toutes les commandes disponibles et leur utilisation
          </p>
        </div>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher une commande..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList>
            <TabsTrigger value="all">Toutes</TabsTrigger>
            {Object.entries(commandCategories).map(([key, category]) => (
              <TabsTrigger key={key} value={key} className="flex items-center gap-2">
                <category.icon className="h-4 w-4" />
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="grid gap-4">
        {filteredCommands.map((command, index) => {
          const category = commandCategories[command.category]
          return (
            <Card key={`${command.category}-${command.name}-${index}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${category.color}`} />
                    <CardTitle className="text-lg">/{command.name}</CardTitle>
                    <Badge variant="secondary">{category.name}</Badge>
                  </div>
                  <Badge variant="outline">{command.permissions}</Badge>
                </div>
                <CardDescription>{command.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>
                    <span className="font-medium text-sm">Utilisation:</span>
                    <code className="ml-2 px-2 py-1 bg-muted rounded text-sm">
                      {command.usage}
                    </code>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {filteredCommands.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          Aucune commande trouvée pour "{searchTerm}"
        </div>
      )}
    </div>
  )
}