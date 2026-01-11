// app/embed/page.js
'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Edit, Trash2, Send, Calendar, Eye, Copy } from 'lucide-react'
import { useRouter } from 'next/navigation'
import axios from 'axios'

export default function EmbedPage() {
  const [embeds, setEmbeds] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [selectedEmbed, setSelectedEmbed] = useState(null)
  const [showPreview, setShowPreview] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get('/api/auth/me', { withCredentials: true })
        setUser(response.data.user)
      } catch (error) {
        window.location.href = '/login'
      }
    }

    const fetchEmbeds = async () => {
      try {
        const response = await axios.get('/api/embed', { withCredentials: true })
        setEmbeds(response.data.embeds)
      } catch (error) {
        console.error('Erreur récupération embeds:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
    fetchEmbeds()
  }, [])

  const handleDelete = async (embedId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet embed ?')) return

    try {
      await axios.delete(`/api/embed/${embedId}`, { withCredentials: true })
      setEmbeds(embeds.filter(embed => embed.id !== embedId))
    } catch (error) {
      console.error('Erreur suppression embed:', error)
    }
  }

  const handleDuplicate = async (embed) => {
    try {
      const newName = `${embed.name} (Copie)`
      await axios.post('/api/embed', {
        embedData: embed.data,
        name: newName
      }, { withCredentials: true })

      // Recharger la liste
      const response = await axios.get('/api/embed', { withCredentials: true })
      setEmbeds(response.data.embeds)
    } catch (error) {
      console.error('Erreur duplication embed:', error)
    }
  }

  const handleSend = async (embedId) => {
    const channelId = prompt('ID du channel Discord où envoyer l\'embed:')
    if (!channelId) return

    try {
      await axios.post(`/api/embed/${embedId}/send`, {
        channelId
      }, { withCredentials: true })
      alert('Embed envoyé avec succès!')
    } catch (error) {
      console.error('Erreur envoi embed:', error)
      alert('Erreur lors de l\'envoi')
    }
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Chargement des embeds...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Embed Builder</h1>
          <p className="text-muted-foreground">Créez et gérez vos embeds Discord</p>
        </div>
        <Button
          onClick={() => router.push('/embed/builder')}
          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
        >
          <Plus className="mr-2 h-4 w-4" />
          Nouveau Embed
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="card-glass">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Embeds
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{embeds.length}</div>
          </CardContent>
        </Card>

        <Card className="card-glass">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Créés cette semaine
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {embeds.filter(embed => {
                const weekAgo = new Date()
                weekAgo.setDate(weekAgo.getDate() - 7)
                return new Date(embed.createdAt) > weekAgo
              }).length}
            </div>
          </CardContent>
        </Card>

        <Card className="card-glass">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Modifiés récemment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {embeds.filter(embed => {
                const dayAgo = new Date()
                dayAgo.setDate(dayAgo.getDate() - 1)
                return new Date(embed.updatedAt) > dayAgo
              }).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des embeds */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {embeds.length === 0 ? (
          <div className="col-span-full">
            <Card className="card-glass">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="text-center">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                    <Plus className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Aucun embed créé</h3>
                  <p className="text-muted-foreground mb-4">
                    Commencez par créer votre premier embed Discord
                  </p>
                  <Button
                    onClick={() => router.push('/embed/builder')}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  >
                    Créer un embed
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          embeds.map((embed) => (
            <Card key={embed.id} className="card-glass group hover:shadow-lg transition-all duration-300">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg truncate">{embed.name}</CardTitle>
                    <CardDescription className="text-sm">
                      Modifié {formatDate(embed.updatedAt)}
                    </CardDescription>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDuplicate(embed)}
                      className="h-8 w-8 p-0"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setSelectedEmbed(embed)
                        setShowPreview(true)
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                {/* Preview mini */}
                <div className="bg-muted/50 rounded-lg p-3 border">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex-shrink-0"></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm">Bot Name</span>
                        <span className="text-xs text-muted-foreground">just now</span>
                      </div>
                      <div className="bg-card border rounded-lg p-2">
                        {embed.data.title && (
                          <div className="font-semibold text-sm mb-1 truncate">
                            {embed.data.title}
                          </div>
                        )}
                        {embed.data.description && (
                          <div className="text-xs text-muted-foreground line-clamp-2">
                            {embed.data.description}
                          </div>
                        )}
                        {embed.data.color && (
                          <div
                            className="w-full h-1 rounded mt-2"
                            style={{ backgroundColor: embed.data.color }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => router.push(`/embed/builder?id=${embed.id}`)}
                    className="flex-1"
                  >
                    <Edit className="mr-2 h-3 w-3" />
                    Modifier
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleSend(embed.id)}
                    className="flex-1"
                  >
                    <Send className="mr-2 h-3 w-3" />
                    Envoyer
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(embed.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Modal Preview */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Preview: {selectedEmbed?.name}</DialogTitle>
            <DialogDescription>
              Aperçu de l'embed tel qu'il apparaîtra sur Discord
            </DialogDescription>
          </DialogHeader>

          {selectedEmbed && (
            <div className="bg-[#36393f] rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex-shrink-0"></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold text-white">Hooligan Security</span>
                    <span className="text-xs text-[#b9bbbe]">Today at 12:00 PM</span>
                    <Badge variant="secondary" className="text-xs">BOT</Badge>
                  </div>

                  <div
                    className="bg-[#2f3136] border-l-4 rounded-lg p-3 max-w-md"
                    style={{
                      borderLeftColor: selectedEmbed.data.color || '#7289da'
                    }}
                  >
                    {selectedEmbed.data.author && (
                      <div className="flex items-center gap-2 mb-2">
                        {selectedEmbed.data.author.icon_url && (
                          <img
                            src={selectedEmbed.data.author.icon_url}
                            alt="Author"
                            className="w-6 h-6 rounded-full"
                          />
                        )}
                        <span className="font-semibold text-sm text-white">
                          {selectedEmbed.data.author.name}
                        </span>
                      </div>
                    )}

                    {selectedEmbed.data.title && (
                      <div className="font-bold text-white mb-2">
                        {selectedEmbed.data.title}
                      </div>
                    )}

                    {selectedEmbed.data.description && (
                      <div className="text-[#dcddde] text-sm mb-2 whitespace-pre-wrap">
                        {selectedEmbed.data.description}
                      </div>
                    )}

                    {selectedEmbed.data.fields && selectedEmbed.data.fields.length > 0 && (
                      <div className="space-y-2 mb-2">
                        {selectedEmbed.data.fields.map((field, index) => (
                          <div key={index} className={`bg-[#202225] rounded p-2 ${field.inline ? 'inline-block w-1/2 mr-1' : 'w-full'}`}>
                            <div className="font-semibold text-white text-xs">{field.name}</div>
                            <div className="text-[#dcddde] text-xs">{field.value}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedEmbed.data.image && selectedEmbed.data.image.url && (
                      <img
                        src={selectedEmbed.data.image.url}
                        alt="Embed image"
                        className="rounded-lg max-w-full h-auto mb-2"
                      />
                    )}

                    {selectedEmbed.data.footer && (
                      <div className="flex items-center gap-2 text-xs text-[#72767d] mt-2">
                        {selectedEmbed.data.footer.icon_url && (
                          <img
                            src={selectedEmbed.data.footer.icon_url}
                            alt="Footer"
                            className="w-4 h-4 rounded-full"
                          />
                        )}
                        <span>{selectedEmbed.data.footer.text}</span>
                      </div>
                    )}
                  </div>

                  {selectedEmbed.data.buttons && selectedEmbed.data.buttons.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {selectedEmbed.data.buttons.slice(0, 5).map((button, index) => (
                        <button
                          key={index}
                          className={`px-4 py-1 rounded text-sm font-medium ${
                            button.style === 'primary' ? 'bg-[#5865f2] text-white' :
                            button.style === 'secondary' ? 'bg-[#4f545c] text-white' :
                            button.style === 'success' ? 'bg-[#57f287] text-black' :
                            button.style === 'danger' ? 'bg-[#ed4245] text-white' :
                            'bg-[#4f545c] text-white'
                          }`}
                        >
                          {button.emoji && <span className="mr-1">{button.emoji}</span>}
                          {button.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}