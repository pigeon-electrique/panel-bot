// components/gestion/roles-manager.js
"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Shield, Plus, Edit, Trash2, Users, Settings, Palette, Loader2, Save, X } from "lucide-react"
import axios from "axios"

export function RolesManager() {
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedRole, setSelectedRole] = useState(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)

  useEffect(() => {
    loadRoles()
  }, [])

  const loadRoles = async () => {
    try {
      const response = await axios.get('/api/setup/roles', { withCredentials: true })
      setRoles(response.data.roles)
    } catch (error) {
      console.error('Erreur lors du chargement des rôles:', error)
    } finally {
      setLoading(false)
    }
  }

  const createRole = async (roleData) => {
    try {
      await axios.post('/api/setup/roles', roleData, { withCredentials: true })
      await loadRoles()
      setIsCreateDialogOpen(false)
    } catch (error) {
      console.error('Erreur lors de la création:', error)
      alert('Erreur lors de la création du rôle')
    }
  }

  const updateRole = async (roleId, updates) => {
    try {
      await axios.put(`/api/setup/roles/${roleId}`, updates, { withCredentials: true })
      await loadRoles()
      setIsEditDialogOpen(false)
      setSelectedRole(null)
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error)
      alert('Erreur lors de la mise à jour du rôle')
    }
  }

  const deleteRole = async (roleId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce rôle ?')) return

    try {
      await axios.delete(`/api/setup/roles/${roleId}`, { withCredentials: true })
      await loadRoles()
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      alert('Erreur lors de la suppression du rôle')
    }
  }

  const updateRolePosition = async (roleId, newPosition) => {
    try {
      await axios.patch(`/api/setup/roles/${roleId}/position`, { position: newPosition }, { withCredentials: true })
      await loadRoles()
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la position:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement des rôles...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Rôles</h1>
          <p className="text-muted-foreground">
            Créez, modifiez et organisez les rôles du serveur
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nouveau Rôle
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Créer un nouveau rôle</DialogTitle>
              <DialogDescription>
                Définissez les propriétés du nouveau rôle
              </DialogDescription>
            </DialogHeader>
            <RoleForm onSave={createRole} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistiques des rôles */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Rôles</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{roles.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rôles assignés</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {roles.reduce((sum, role) => sum + (role.memberCount || 0), 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rôles modérés</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {roles.filter(role => role.permissions?.includes('ADMINISTRATOR') || role.permissions?.includes('MANAGE_ROLES')).length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="list" className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">Liste des Rôles</TabsTrigger>
          <TabsTrigger value="hierarchy">Hiérarchie</TabsTrigger>
          <TabsTrigger value="permissions">Permissions</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <div className="space-y-2">
            {roles
              .sort((a, b) => (b.position || 0) - (a.position || 0))
              .map((role) => (
                <Card key={role.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div
                          className="w-6 h-6 rounded"
                          style={{ backgroundColor: role.color ? `#${role.color.toString(16)}` : '#99aab5' }}
                        />
                        <div>
                          <p className="font-medium">{role.name}</p>
                          <div className="flex gap-2 mt-1">
                            <Badge variant="outline">{role.memberCount || 0} membres</Badge>
                            {role.mentionable && <Badge variant="secondary">Mentionnable</Badge>}
                            {role.hoist && <Badge variant="secondary">Séparé</Badge>}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Dialog open={isEditDialogOpen && selectedRole?.id === role.id} onOpenChange={(open) => {
                          setIsEditDialogOpen(open)
                          if (!open) setSelectedRole(null)
                        }}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => setSelectedRole(role)}>
                              <Edit className="h-4 w-4 mr-2" />
                              Modifier
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Modifier {role.name}</DialogTitle>
                              <DialogDescription>
                                Modifiez les propriétés du rôle
                              </DialogDescription>
                            </DialogHeader>
                            <RoleForm role={role} onSave={(updates) => updateRole(role.id, updates)} />
                          </DialogContent>
                        </Dialog>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deleteRole(role.id)}
                          disabled={role.managed}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>
        </TabsContent>

        <TabsContent value="hierarchy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Hiérarchie des Rôles</CardTitle>
              <CardDescription>Faites glisser pour réorganiser la hiérarchie</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {roles
                  .sort((a, b) => (b.position || 0) - (a.position || 0))
                  .map((role, index) => (
                    <div key={role.id} className="flex items-center gap-3 p-3 border rounded">
                      <span className="text-sm text-muted-foreground w-6">{index + 1}</span>
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: role.color ? `#${role.color.toString(16)}` : '#99aab5' }}
                      />
                      <span className="font-medium">{role.name}</span>
                      <div className="ml-auto flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateRolePosition(role.id, (role.position || 0) + 1)}
                        >
                          ↑
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => updateRolePosition(role.id, (role.position || 0) - 1)}
                        >
                          ↓
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Permissions Globales</CardTitle>
              <CardDescription>Gérez les permissions par défaut et les restrictions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Interface de gestion des permissions à implémenter</p>
                <p className="text-sm">Permissions Discord, restrictions, héritage</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function RoleForm({ role, onSave }) {
  const [name, setName] = useState(role?.name || "")
  const [color, setColor] = useState(role?.color ? `#${role.color.toString(16)}` : "#99aab5")
  const [mentionable, setMentionable] = useState(role?.mentionable || false)
  const [hoist, setHoist] = useState(role?.hoist || false)
  const [permissions, setPermissions] = useState(role?.permissions || [])

  const handleSave = () => {
    const roleData = {
      name,
      color: parseInt(color.replace('#', ''), 16),
      mentionable,
      hoist,
      permissions
    }
    onSave(roleData)
  }

  const togglePermission = (permission) => {
    setPermissions(prev =>
      prev.includes(permission)
        ? prev.filter(p => p !== permission)
        : [...prev, permission]
    )
  }

  const permissionCategories = {
    "Général": [
      "VIEW_CHANNEL", "MANAGE_CHANNELS", "MANAGE_ROLES", "MANAGE_GUILD",
      "VIEW_AUDIT_LOG", "MANAGE_WEBHOOKS", "MANAGE_EMOJIS_AND_STICKERS"
    ],
    "Texte": [
      "SEND_MESSAGES", "SEND_TTS_MESSAGES", "MANAGE_MESSAGES", "EMBED_LINKS",
      "ATTACH_FILES", "READ_MESSAGE_HISTORY", "MENTION_EVERYONE", "USE_EXTERNAL_EMOJIS",
      "ADD_REACTIONS"
    ],
    "Voix": [
      "CONNECT", "SPEAK", "STREAM", "USE_VAD", "PRIORITY_SPEAKER",
      "MUTE_MEMBERS", "DEAFEN_MEMBERS", "MOVE_MEMBERS"
    ],
    "Modération": [
      "KICK_MEMBERS", "BAN_MEMBERS", "ADMINISTRATOR", "MODERATE_MEMBERS"
    ]
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nom du rôle</Label>
          <Input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nouveau rôle"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="color">Couleur</Label>
          <div className="flex gap-2">
            <Input
              id="color"
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-16 h-10 p-1"
            />
            <Input
              value={color}
              onChange={(e) => setColor(e.target.value)}
              placeholder="#99aab5"
              className="flex-1"
            />
          </div>
        </div>
      </div>

      <div className="flex gap-6">
        <div className="flex items-center space-x-2">
          <Switch
            id="mentionable"
            checked={mentionable}
            onCheckedChange={setMentionable}
          />
          <Label htmlFor="mentionable">Mentionnable</Label>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="hoist"
            checked={hoist}
            onCheckedChange={setHoist}
          />
          <Label htmlFor="hoist">Afficher séparément</Label>
        </div>
      </div>

      <div className="space-y-4">
        <Label>Permissions</Label>
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="general">Général</TabsTrigger>
            <TabsTrigger value="text">Texte</TabsTrigger>
            <TabsTrigger value="voice">Voix</TabsTrigger>
            <TabsTrigger value="mod">Modération</TabsTrigger>
          </TabsList>

          {Object.entries(permissionCategories).map(([category, perms]) => (
            <TabsContent key={category.toLowerCase()} value={category.toLowerCase()} className="space-y-2">
              <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                {perms.map((permission) => (
                  <div
                    key={permission}
                    className={`flex items-center gap-2 p-2 border rounded cursor-pointer text-sm ${
                      permissions.includes(permission) ? 'bg-primary/10 border-primary' : ''
                    }`}
                    onClick={() => togglePermission(permission)}
                  >
                    <input
                      type="checkbox"
                      checked={permissions.includes(permission)}
                      onChange={() => togglePermission(permission)}
                      className="rounded"
                    />
                    <span>{permission.replace(/_/g, ' ').toLowerCase()}</span>
                  </div>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>

      <Button onClick={handleSave} className="w-full">
        <Save className="h-4 w-4 mr-2" />
        {role ? 'Sauvegarder' : 'Créer le rôle'}
      </Button>
    </div>
  )
}