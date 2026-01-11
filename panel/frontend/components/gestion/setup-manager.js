// components/gestion/setup-manager.js
"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Settings, Users, Shield, BarChart3, Loader2, Save } from "lucide-react"
import axios from "axios"

export function SetupManager() {
  const [config, setConfig] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [channels, setChannels] = useState([])
  const [roles, setRoles] = useState([])

  useEffect(() => {
    loadConfig()
    loadChannels()
    loadRoles()
  }, [])

  const loadConfig = async () => {
    try {
      const response = await axios.get('/api/setup/config', { withCredentials: true })
      setConfig(response.data.config)
    } catch (error) {
      console.error('Erreur lors du chargement de la config:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadChannels = async () => {
    try {
      const response = await axios.get('/api/setup/channels', { withCredentials: true })
      setChannels(response.data.channels)
    } catch (error) {
      console.error('Erreur lors du chargement des salons:', error)
    }
  }

  const loadRoles = async () => {
    try {
      const response = await axios.get('/api/setup/roles', { withCredentials: true })
      setRoles(response.data.roles)
    } catch (error) {
      console.error('Erreur lors du chargement des rôles:', error)
    }
  }

  const updateConfig = (category, field, value) => {
    setConfig(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [field]: value
      }
    }))
  }

  const saveConfig = async () => {
    setSaving(true)
    try {
      await axios.post('/api/setup/config', { config }, { withCredentials: true })
      alert('Configuration sauvegardée avec succès !')
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
      alert('Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement de la configuration...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Configuration du Serveur</h1>
          <p className="text-muted-foreground">
            Gérez tous les paramètres du bot depuis cette interface centralisée
          </p>
        </div>
        <Button onClick={saveConfig} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
          Sauvegarder
        </Button>
      </div>

      <Tabs defaultValue="recrutement" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="recrutement" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Recrutement
          </TabsTrigger>
          <TabsTrigger value="ras" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            RAS
          </TabsTrigger>
          <TabsTrigger value="effectif" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Effectif
          </TabsTrigger>
        </TabsList>

        <TabsContent value="recrutement" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuration Recrutement</CardTitle>
              <CardDescription>Paramètres pour le système de recrutement</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="recrutement-channel">Salon de recrutement</Label>
                  <Select
                    value={config?.recrutement?.channelId || ""}
                    onValueChange={(value) => updateConfig('recrutement', 'channelId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un salon" />
                    </SelectTrigger>
                    <SelectContent>
                      {channels.map((channel) => (
                        <SelectItem key={channel.id} value={channel.id}>
                          #{channel.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recrutement-category">Catégorie candidatures</Label>
                  <Select
                    value={config?.recrutement?.categoryId || ""}
                    onValueChange={(value) => updateConfig('recrutement', 'categoryId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      {channels.filter(c => c.type === 4).map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          📁 {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="recrutement-message">Message de recrutement</Label>
                <textarea
                  id="recrutement-message"
                  className="w-full min-h-32 p-3 border rounded-md"
                  value={config?.recrutement?.message || ""}
                  onChange={(e) => updateConfig('recrutement', 'message', e.target.value)}
                  placeholder="Message affiché dans l'embed de recrutement..."
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ras" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuration RAS</CardTitle>
              <CardDescription>Paramètres pour le système de rondes RAS</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ras-logs">Salon des logs RAS</Label>
                  <Select
                    value={config?.ras?.logChannelId || ""}
                    onValueChange={(value) => updateConfig('ras', 'logChannelId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un salon" />
                    </SelectTrigger>
                    <SelectContent>
                      {channels.map((channel) => (
                        <SelectItem key={channel.id} value={channel.id}>
                          #{channel.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ras-cooldown">Cooldown RAS (minutes)</Label>
                  <Input
                    id="ras-cooldown"
                    type="number"
                    min="1"
                    max="60"
                    value={config?.ras?.cooldown || 10}
                    onChange={(e) => updateConfig('ras', 'cooldown', parseInt(e.target.value))}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="ras-enabled"
                  checked={config?.ras?.enabled || false}
                  onChange={(e) => updateConfig('ras', 'enabled', e.target.checked)}
                />
                <Label htmlFor="ras-enabled">Activer le système RAS</Label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="effectif" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuration Effectif</CardTitle>
              <CardDescription>Paramètres pour la gestion des effectifs</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="effectif-prefix">Préfix des rôles</Label>
                  <Input
                    id="effectif-prefix"
                    value={config?.effectif?.rolePrefix || ""}
                    onChange={(e) => updateConfig('effectif', 'rolePrefix', e.target.value)}
                    placeholder="Ex: [Hooligan]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="effectif-role">Rôle de base</Label>
                  <Select
                    value={config?.effectif?.baseRoleId || ""}
                    onValueChange={(value) => updateConfig('effectif', 'baseRoleId', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner un rôle" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role.id} value={role.id}>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-4 h-4 rounded"
                              style={{ backgroundColor: role.color ? `#${role.color.toString(16)}` : '#99aab5' }}
                            />
                            {role.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="effectif-welcome">Message de bienvenue</Label>
                <textarea
                  id="effectif-welcome"
                  className="w-full min-h-24 p-3 border rounded-md"
                  value={config?.effectif?.welcomeMessage || ""}
                  onChange={(e) => updateConfig('effectif', 'welcomeMessage', e.target.value)}
                  placeholder="Message affiché lors de l'arrivée d'un nouveau membre..."
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}