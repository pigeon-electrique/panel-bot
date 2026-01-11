// components/gestion/effectif-manager.js
"use client"

import * as React from "react"
import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, Search, Edit, UserPlus, TrendingUp, BarChart3, Loader2, Save } from "lucide-react"
import axios from "axios"

export function EffectifManager() {
  const [members, setMembers] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedMember, setSelectedMember] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [roles, setRoles] = useState([])

  useEffect(() => {
    loadMembers()
    loadStats()
    loadRoles()
  }, [])

  const loadMembers = async () => {
    try {
      const response = await axios.get('/api/effectif/members', { withCredentials: true })
      setMembers(response.data.members)
    } catch (error) {
      console.error('Erreur lors du chargement des membres:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadStats = async () => {
    try {
      const response = await axios.get('/api/effectif/stats', { withCredentials: true })
      setStats(response.data.stats)
    } catch (error) {
      console.error('Erreur lors du chargement des stats:', error)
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

  const updateMember = async (memberId, updates) => {
    try {
      await axios.post('/api/effectif/update', {
        memberId,
        ...updates
      }, { withCredentials: true })
      await loadMembers()
      setEditMode(false)
      setSelectedMember(null)
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error)
      alert('Erreur lors de la mise à jour')
    }
  }

  const filteredMembers = React.useMemo(() => {
    return members.filter(member =>
      member.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.nickname?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.userId === searchTerm
    )
  }, [members, searchTerm])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Chargement des effectifs...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Gestion des Effectifs</h1>
          <p className="text-muted-foreground">
            Gérez les rôles, pseudos et suivez l'évolution des membres
          </p>
        </div>
        <Button onClick={() => { loadMembers(); loadStats(); }}>
          Actualiser
        </Button>
      </div>

      {/* Statistiques */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Membres</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalMembers}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Nouveaux ce mois</CardTitle>
              <UserPlus className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.newThisMonth}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Membres actifs</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeMembers}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Taux de rétention</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.retentionRate}%</div>
            </CardContent>
          </Card>
        </div>
      )}

      <Tabs defaultValue="members" className="space-y-4">
        <TabsList>
          <TabsTrigger value="members">Membres</TabsTrigger>
          <TabsTrigger value="roles">Rôles</TabsTrigger>
          <TabsTrigger value="stats">Statistiques</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="space-y-4">
          {/* Recherche */}
          <Card>
            <CardContent className="pt-6">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher par nom, pseudo ou ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </CardContent>
          </Card>

          {/* Liste des membres */}
          <div className="grid gap-4">
            {filteredMembers.map((member) => (
              <Card key={member.userId}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Avatar>
                        <AvatarImage src={member.avatar} alt={member.username} />
                        <AvatarFallback>{member.username?.charAt(0)?.toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{member.username}</p>
                        {member.nickname && (
                          <p className="text-sm text-muted-foreground">"{member.nickname}"</p>
                        )}
                        <div className="flex gap-2 mt-1">
                          {member.roles?.map((roleId) => {
                            const role = roles.find(r => r.id === roleId)
                            return role ? (
                              <Badge key={roleId} variant="secondary" className="text-xs">
                                {role.name}
                              </Badge>
                            ) : null
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">
                        Rejoint {new Date(member.joinedAt).toLocaleDateString('fr-FR')}
                      </Badge>

                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4 mr-2" />
                            Modifier
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Modifier {member.username}</DialogTitle>
                            <DialogDescription>
                              Modifier le pseudo et les rôles du membre
                            </DialogDescription>
                          </DialogHeader>
                          <MemberEditForm
                            member={member}
                            roles={roles}
                            onSave={(updates) => updateMember(member.userId, updates)}
                          />
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredMembers.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              Aucun membre trouvé
            </div>
          )}
        </TabsContent>

        <TabsContent value="roles" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Gestion des Rôles</CardTitle>
              <CardDescription>Créer et modifier les rôles du serveur</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {roles.map((role) => (
                  <div key={role.id} className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: role.color ? `#${role.color.toString(16)}` : '#99aab5' }}
                      />
                      <span className="font-medium">{role.name}</span>
                      <Badge variant="outline">{role.memberCount} membres</Badge>
                    </div>
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Modifier
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Évolution des Effectifs</CardTitle>
              <CardDescription>Graphiques et tendances des membres</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Graphiques d'évolution à implémenter</p>
                <p className="text-sm">Croissance des membres, activité, rétention</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

function MemberEditForm({ member, roles, onSave }) {
  const [nickname, setNickname] = useState(member.nickname || "")
  const [selectedRoles, setSelectedRoles] = useState(member.roles || [])

  const handleSave = () => {
    onSave({
      nickname: nickname || null,
      roles: selectedRoles
    })
  }

  const toggleRole = (roleId) => {
    setSelectedRoles(prev =>
      prev.includes(roleId)
        ? prev.filter(id => id !== roleId)
        : [...prev, roleId]
    )
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="nickname">Pseudo</Label>
        <Input
          id="nickname"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="Laisser vide pour utiliser le nom par défaut"
        />
      </div>

      <div className="space-y-2">
        <Label>Rôles</Label>
        <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
          {roles.map((role) => (
            <div
              key={role.id}
              className={`flex items-center gap-2 p-2 border rounded cursor-pointer ${
                selectedRoles.includes(role.id) ? 'bg-primary/10 border-primary' : ''
              }`}
              onClick={() => toggleRole(role.id)}
            >
              <div
                className="w-3 h-3 rounded"
                style={{ backgroundColor: role.color ? `#${role.color.toString(16)}` : '#99aab5' }}
              />
              <span className="text-sm">{role.name}</span>
            </div>
          ))}
        </div>
      </div>

      <Button onClick={handleSave} className="w-full">
        <Save className="h-4 w-4 mr-2" />
        Sauvegarder
      </Button>
    </div>
  )
}