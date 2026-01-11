// app/embed/builder/page.js
'use client'

import { useEffect, useState, Suspense } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { Plus, Minus, Save, ArrowLeft, Calendar, Clock, Repeat, Hash, Send } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useSearchParams } from 'next/navigation'
import axios from 'axios'

function EmbedBuilderContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get('id')

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [embedName, setEmbedName] = useState('Mon Embed')

  // Données de l'embed
  const [embedData, setEmbedData] = useState({
    title: '',
    description: '',
    url: '',
    color: '#7289da',
    timestamp: '',
    author: {
      name: '',
      url: '',
      icon_url: ''
    },
    thumbnail: {
      url: ''
    },
    image: {
      url: ''
    },
    footer: {
      text: '',
      icon_url: ''
    },
    fields: [],
    buttons: []
  })

  // Templates d'envoi
  const [scheduleData, setScheduleData] = useState({
    type: 'once', // once, daily, weekly
    dates: [],
    time: '12:00',
    days: [], // pour weekly
    repeat: false
  })

  const [showScheduleDialog, setShowScheduleDialog] = useState(false)

  // États pour l'envoi direct
  const [channels, setChannels] = useState([])
  const [selectedChannel, setSelectedChannel] = useState('')
  const [channelSearch, setChannelSearch] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get('/api/auth/me', { withCredentials: true })
        setUser(response.data.user)
      } catch (error) {
        window.location.href = '/login'
      }
    }

    const loadEmbed = async () => {
      if (editId) {
        try {
          const response = await axios.get(`/api/embed/${editId}`, { withCredentials: true })
          setEmbedData(response.data.embed.data)
          setEmbedName(response.data.embed.name)
        } catch (error) {
          console.error('Erreur chargement embed:', error)
        }
      }
    }

    const fetchChannels = async () => {
      try {
        const response = await axios.get('/api/embed/channels/list', { withCredentials: true })
        setChannels(response.data.channels)
      } catch (error) {
        console.error('Erreur chargement salons:', error)
      }
    }

    fetchUser()
    loadEmbed()
    fetchChannels()
    setLoading(false)
  }, [editId])

  const updateEmbedData = (path, value) => {
    setEmbedData(prev => {
      const newData = { ...prev }
      const keys = path.split('.')
      let current = newData

      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {}
        current = current[keys[i]]
      }

      current[keys[keys.length - 1]] = value
      return newData
    })
  }

  const addField = () => {
    setEmbedData(prev => ({
      ...prev,
      fields: [...prev.fields, { name: '', value: '', inline: false }]
    }))
  }

  const removeField = (index) => {
    setEmbedData(prev => ({
      ...prev,
      fields: prev.fields.filter((_, i) => i !== index)
    }))
  }

  const updateField = (index, field, value) => {
    setEmbedData(prev => ({
      ...prev,
      fields: prev.fields.map((f, i) =>
        i === index ? { ...f, [field]: value } : f
      )
    }))
  }

  const addButton = () => {
    setEmbedData(prev => ({
      ...prev,
      buttons: [...prev.buttons, {
        label: '',
        style: 'primary',
        custom_id: `button_${Date.now()}`,
        url: '',
        emoji: '',
        disabled: false
      }]
    }))
  }

  const removeButton = (index) => {
    setEmbedData(prev => ({
      ...prev,
      buttons: prev.buttons.filter((_, i) => i !== index)
    }))
  }

  const updateButton = (index, field, value) => {
    setEmbedData(prev => ({
      ...prev,
      buttons: prev.buttons.map((b, i) =>
        i === index ? { ...b, [field]: value } : b
      )
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      if (editId) {
        await axios.put(`/api/embed/${editId}`, {
          embedData,
          name: embedName
        }, { withCredentials: true })
      } else {
        await axios.post('/api/embed', {
          embedData,
          name: embedName
        }, { withCredentials: true })
      }
      router.push('/embed')
    } catch (error) {
      console.error('Erreur sauvegarde:', error)
      alert('Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  const handleSend = async () => {
    if (!selectedChannel) {
      alert('Veuillez sélectionner un canal')
      return
    }

    setSending(true)
    try {
      const embedId = editId || await saveEmbed()
      await axios.post(`/api/embed/${embedId}/send`, {
        channelId: selectedChannel
      }, { withCredentials: true })
      alert('Embed envoyé avec succès!')
    } catch (error) {
      console.error('Erreur envoi:', error)
      alert('Erreur lors de l\'envoi de l\'embed')
    } finally {
      setSending(false)
    }
  }
  }

  const saveEmbed = async () => {
    try {
      const response = await axios.post('/api/embed', {
        embedData,
        name: embedName
      }, { withCredentials: true })
      return response.data.id
    } catch (error) {
      throw error
    }
  }

  const handleSchedule = async () => {
    if (!editId) {
      alert('Veuillez d\'abord sauvegarder l\'embed')
      return
    }

    try {
      await axios.post(`/api/embed/${editId}/schedule`, {
        templateId: 'default',
        scheduleData
      }, { withCredentials: true })
      alert('Programmation créée avec succès!')
      setShowScheduleDialog(false)
    } catch (error) {
      console.error('Erreur programmation:', error)
      alert('Erreur lors de la programmation')
    }
  }

  const addScheduleDate = () => {
    setScheduleData(prev => ({
      ...prev,
      dates: [...prev.dates, new Date().toISOString().split('T')[0]]
    }))
  }

  const removeScheduleDate = (index) => {
    setScheduleData(prev => ({
      ...prev,
      dates: prev.dates.filter((_, i) => i !== index)
    }))
  }

  const updateScheduleDate = (index, value) => {
    setScheduleData(prev => ({
      ...prev,
      dates: prev.dates.map((d, i) => i === index ? value : d)
    }))
  }

  const toggleScheduleDay = (day) => {
    setScheduleData(prev => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter(d => d !== day)
        : [...prev.days, day]
    }))
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => router.push('/embed')}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour
            </Button>
            <div>
              <h1 className="text-3xl font-bold">
                {editId ? 'Modifier l\'embed' : 'Créer un embed'}
              </h1>
              <p className="text-muted-foreground">
                Construisez votre embed Discord personnalisé
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Sélecteur de canal */}
            <div className="flex items-center gap-2">
              <Label className="text-sm font-medium">Canal:</Label>
              <Select value={selectedChannel} onValueChange={setSelectedChannel}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Sélectionner un canal..." />
                </SelectTrigger>
                <SelectContent>
                  <div className="p-2">
                    <Input
                      placeholder="Rechercher un canal..."
                      value={channelSearch}
                      onChange={(e) => setChannelSearch(e.target.value)}
                      className="mb-2"
                    />
                  </div>
                  {channels
                    .filter(channel =>
                      channel.name.toLowerCase().includes(channelSearch.toLowerCase()) ||
                      channel.category?.toLowerCase().includes(channelSearch.toLowerCase())
                    )
                    .map(channel => (
                      <SelectItem key={channel.id} value={channel.id}>
                        <div className="flex items-center gap-2">
                          <Hash className="h-4 w-4" />
                          <span>{channel.name}</span>
                          {channel.category && (
                            <span className="text-xs text-muted-foreground">
                              ({channel.category})
                            </span>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleSend}
                disabled={sending || !selectedChannel}
                variant="outline"
                className="border-green-500 text-green-500 hover:bg-green-500 hover:text-white"
              >
                <Send className="mr-2 h-4 w-4" />
                {sending ? 'Envoi...' : 'Envoyer'}
              </Button>

              <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Calendar className="mr-2 h-4 w-4" />
                    Programmer
                  </Button>
                </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Programmer l'envoi</DialogTitle>
                  <DialogDescription>
                    Choisissez quand envoyer cet embed automatiquement
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div>
                    <Label>Type de programmation</Label>
                    <Select
                      value={scheduleData.type}
                      onValueChange={(value) => setScheduleData(prev => ({ ...prev, type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="once">Une fois</SelectItem>
                        <SelectItem value="daily">Quotidien</SelectItem>
                        <SelectItem value="weekly">Hebdomadaire</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {scheduleData.type === 'once' && (
                    <div>
                      <Label>Dates d'envoi</Label>
                      <div className="space-y-2">
                        {scheduleData.dates.map((date, index) => (
                          <div key={index} className="flex gap-2">
                            <Input
                              type="date"
                              value={date}
                              onChange={(e) => updateScheduleDate(index, e.target.value)}
                            />
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => removeScheduleDate(index)}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={addScheduleDate}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Ajouter une date
                        </Button>
                      </div>
                    </div>
                  )}

                  {(scheduleData.type === 'daily' || scheduleData.type === 'weekly') && (
                    <div>
                      <Label>Heure d'envoi</Label>
                      <Input
                        type="time"
                        value={scheduleData.time}
                        onChange={(e) => setScheduleData(prev => ({ ...prev, time: e.target.value }))}
                      />
                    </div>
                  )}

                  {scheduleData.type === 'weekly' && (
                    <div>
                      <Label>Jours de la semaine</Label>
                      <div className="grid grid-cols-7 gap-2">
                        {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map((day, index) => (
                          <Button
                            key={day}
                            size="sm"
                            variant={scheduleData.days.includes(index) ? "default" : "outline"}
                            onClick={() => toggleScheduleDay(index)}
                            className="text-xs"
                          >
                            {day}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}

                  <Button onClick={handleSchedule} className="w-full">
                    Programmer l'envoi
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              <Save className="mr-2 h-4 w-4" />
              {saving ? 'Sauvegarde...' : 'Sauvegarder'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Builder Panel */}
          <div className="space-y-6">
            {/* Nom de l'embed */}
            <Card className="card-glass">
              <CardHeader>
                <CardTitle>Nom de l'embed</CardTitle>
              </CardHeader>
              <CardContent>
                <Input
                  value={embedName}
                  onChange={(e) => setEmbedName(e.target.value)}
                  placeholder="Mon super embed"
                />
              </CardContent>
            </Card>

            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic">Basique</TabsTrigger>
                <TabsTrigger value="author">Auteur</TabsTrigger>
                <TabsTrigger value="fields">Champs</TabsTrigger>
                <TabsTrigger value="buttons">Boutons</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <Card className="card-glass">
                  <CardHeader>
                    <CardTitle>Informations de base</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="title">Titre</Label>
                      <Input
                        id="title"
                        value={embedData.title}
                        onChange={(e) => updateEmbedData('title', e.target.value)}
                        placeholder="Titre de l'embed"
                        maxLength={256}
                      />
                    </div>

                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={embedData.description}
                        onChange={(e) => updateEmbedData('description', e.target.value)}
                        placeholder="Description de l'embed"
                        maxLength={4096}
                        rows={4}
                      />
                    </div>

                    <div>
                      <Label htmlFor="url">URL (cliquable)</Label>
                      <Input
                        id="url"
                        type="url"
                        value={embedData.url}
                        onChange={(e) => updateEmbedData('url', e.target.value)}
                        placeholder="https://example.com"
                      />
                    </div>

                    <div>
                      <Label htmlFor="color">Couleur</Label>
                      <div className="flex gap-2">
                        <Input
                          id="color"
                          type="color"
                          value={embedData.color}
                          onChange={(e) => updateEmbedData('color', e.target.value)}
                          className="w-16 h-10"
                        />
                        <Input
                          value={embedData.color}
                          onChange={(e) => updateEmbedData('color', e.target.value)}
                          placeholder="#7289da"
                          className="flex-1"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="timestamp">Timestamp</Label>
                      <Input
                        id="timestamp"
                        type="datetime-local"
                        value={embedData.timestamp}
                        onChange={(e) => updateEmbedData('timestamp', e.target.value)}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-glass">
                  <CardHeader>
                    <CardTitle>Médias</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="thumbnail">Miniature (URL)</Label>
                      <Input
                        id="thumbnail"
                        type="url"
                        value={embedData.thumbnail.url}
                        onChange={(e) => updateEmbedData('thumbnail.url', e.target.value)}
                        placeholder="https://example.com/image.png"
                      />
                    </div>

                    <div>
                      <Label htmlFor="image">Image principale (URL)</Label>
                      <Input
                        id="image"
                        type="url"
                        value={embedData.image.url}
                        onChange={(e) => updateEmbedData('image.url', e.target.value)}
                        placeholder="https://example.com/image.png"
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="card-glass">
                  <CardHeader>
                    <CardTitle>Footer</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="footer-text">Texte du footer</Label>
                      <Input
                        id="footer-text"
                        value={embedData.footer.text}
                        onChange={(e) => updateEmbedData('footer.text', e.target.value)}
                        placeholder="Texte du footer"
                        maxLength={2048}
                      />
                    </div>

                    <div>
                      <Label htmlFor="footer-icon">Icône du footer (URL)</Label>
                      <Input
                        id="footer-icon"
                        type="url"
                        value={embedData.footer.icon_url}
                        onChange={(e) => updateEmbedData('footer.icon_url', e.target.value)}
                        placeholder="https://example.com/icon.png"
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="author" className="space-y-4">
                <Card className="card-glass">
                  <CardHeader>
                    <CardTitle>Auteur</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="author-name">Nom de l'auteur</Label>
                      <Input
                        id="author-name"
                        value={embedData.author.name}
                        onChange={(e) => updateEmbedData('author.name', e.target.value)}
                        placeholder="Nom de l'auteur"
                        maxLength={256}
                      />
                    </div>

                    <div>
                      <Label htmlFor="author-url">URL de l'auteur</Label>
                      <Input
                        id="author-url"
                        type="url"
                        value={embedData.author.url}
                        onChange={(e) => updateEmbedData('author.url', e.target.value)}
                        placeholder="https://example.com"
                      />
                    </div>

                    <div>
                      <Label htmlFor="author-icon">Icône de l'auteur (URL)</Label>
                      <Input
                        id="author-icon"
                        type="url"
                        value={embedData.author.icon_url}
                        onChange={(e) => updateEmbedData('author.icon_url', e.target.value)}
                        placeholder="https://example.com/icon.png"
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="fields" className="space-y-4">
                <Card className="card-glass">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Champs personnalisés</CardTitle>
                    <Button onClick={addField} size="sm">
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {embedData.fields.map((field, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-medium">Champ {index + 1}</h4>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => removeField(index)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>Nom du champ</Label>
                            <Input
                              value={field.name}
                              onChange={(e) => updateField(index, 'name', e.target.value)}
                              placeholder="Titre du champ"
                              maxLength={256}
                            />
                          </div>
                          <div className="flex items-center space-x-2">
                            <Switch
                              checked={field.inline}
                              onCheckedChange={(checked) => updateField(index, 'inline', checked)}
                            />
                            <Label>En ligne</Label>
                          </div>
                        </div>

                        <div>
                          <Label>Valeur du champ</Label>
                          <Textarea
                            value={field.value}
                            onChange={(e) => updateField(index, 'value', e.target.value)}
                            placeholder="Contenu du champ"
                            maxLength={1024}
                            rows={2}
                          />
                        </div>
                      </div>
                    ))}

                    {embedData.fields.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        Aucun champ personnalisé. Cliquez sur "Ajouter" pour en créer un.
                      </p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="buttons" className="space-y-4">
                <Card className="card-glass">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Boutons interactifs</CardTitle>
                    <Button onClick={addButton} size="sm" disabled={embedData.buttons.length >= 5}>
                      <Plus className="mr-2 h-4 w-4" />
                      Ajouter
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {embedData.buttons.map((button, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="font-medium">Bouton {index + 1}</h4>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => removeButton(index)}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>Label du bouton</Label>
                            <Input
                              value={button.label}
                              onChange={(e) => updateButton(index, 'label', e.target.value)}
                              placeholder="Cliquez ici"
                              maxLength={80}
                            />
                          </div>
                          <div>
                            <Label>Style</Label>
                            <Select
                              value={button.style}
                              onValueChange={(value) => updateButton(index, 'style', value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="primary">Primaire (Bleu)</SelectItem>
                                <SelectItem value="secondary">Secondaire (Gris)</SelectItem>
                                <SelectItem value="success">Succès (Vert)</SelectItem>
                                <SelectItem value="danger">Danger (Rouge)</SelectItem>
                                <SelectItem value="link">Lien</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label>Emoji (optionnel)</Label>
                            <Input
                              value={button.emoji}
                              onChange={(e) => updateButton(index, 'emoji', e.target.value)}
                              placeholder="🔥"
                            />
                          </div>
                          <div>
                            <Label>URL (pour style "link")</Label>
                            <Input
                              type="url"
                              value={button.url}
                              onChange={(e) => updateButton(index, 'url', e.target.value)}
                              placeholder="https://example.com"
                            />
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={button.disabled}
                            onCheckedChange={(checked) => updateButton(index, 'disabled', checked)}
                          />
                          <Label>Désactivé</Label>
                        </div>
                      </div>
                    ))}

                    {embedData.buttons.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        Aucun bouton. Cliquez sur "Ajouter" pour en créer un.
                      </p>
                    )}

                    {embedData.buttons.length >= 5 && (
                      <p className="text-center text-yellow-600 text-sm">
                        Maximum 5 boutons par embed atteint.
                      </p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Preview Panel */}
          <div className="space-y-6">
            <Card className="card-glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  Preview Discord
                </CardTitle>
                <CardDescription>
                  Aperçu temps réel de votre embed
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-[#36393f] rounded-lg p-4 min-h-[600px]">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex-shrink-0"></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-white">Hooligan Security</span>
                        <span className="text-xs text-[#b9bbbe]">just now</span>
                        <Badge variant="secondary" className="text-xs bg-[#5865f2] text-white">BOT</Badge>
                      </div>

                      <div
                        className="bg-[#2f3136] border-l-4 rounded-lg p-3 max-w-md"
                        style={{
                          borderLeftColor: embedData.color || '#7289da'
                        }}
                      >
                        {embedData.author?.name && (
                          <div className="flex items-center gap-2 mb-2">
                            {embedData.author.icon_url && (
                              <img
                                src={embedData.author.icon_url}
                                alt="Author"
                                className="w-6 h-6 rounded-full"
                                onError={(e) => e.target.style.display = 'none'}
                              />
                            )}
                            <span className="font-semibold text-sm text-white">
                              {embedData.author.name}
                            </span>
                            {embedData.author.url && (
                              <a
                                href={embedData.author.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-[#00aff4] hover:underline"
                              >
                                🔗
                              </a>
                            )}
                          </div>
                        )}

                        {embedData.title && (
                          <div className="font-bold text-white mb-2 text-lg">
                            {embedData.url ? (
                              <a
                                href={embedData.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:underline"
                              >
                                {embedData.title}
                              </a>
                            ) : (
                              embedData.title
                            )}
                          </div>
                        )}

                        {embedData.description && (
                          <div className="text-[#dcddde] text-sm mb-2 whitespace-pre-wrap">
                            {embedData.description}
                          </div>
                        )}

                        {embedData.fields && embedData.fields.length > 0 && (
                          <div className="space-y-2 mb-2">
                            {embedData.fields.map((field, index) => (
                              <div
                                key={index}
                                className={`bg-[#202225] rounded p-2 ${field.inline ? 'inline-block w-1/2 mr-1 align-top' : 'w-full'}`}
                              >
                                <div className="font-semibold text-white text-xs uppercase">{field.name}</div>
                                <div className="text-[#dcddde] text-xs whitespace-pre-wrap">{field.value}</div>
                              </div>
                            ))}
                          </div>
                        )}

                        {embedData.image?.url && (
                          <img
                            src={embedData.image.url}
                            alt="Embed image"
                            className="rounded-lg max-w-full h-auto mb-2"
                            onError={(e) => e.target.style.display = 'none'}
                          />
                        )}

                        {embedData.footer && (
                          <div className="flex items-center gap-2 text-xs text-[#72767d] mt-2">
                            {embedData.footer.icon_url && (
                              <img
                                src={embedData.footer.icon_url}
                                alt="Footer"
                                className="w-4 h-4 rounded-full"
                                onError={(e) => e.target.style.display = 'none'}
                              />
                            )}
                            <span>{embedData.footer.text}</span>
                            {embedData.timestamp && (
                              <span className="ml-auto">
                                {new Date(embedData.timestamp).toLocaleString('fr-FR', {
                                  month: '2-digit',
                                  day: '2-digit',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {embedData.thumbnail?.url && (
                        <img
                          src={embedData.thumbnail.url}
                          alt="Thumbnail"
                          className="w-20 h-20 rounded-lg ml-3 float-right"
                          onError={(e) => e.target.style.display = 'none'}
                        />
                      )}

                      {embedData.buttons && embedData.buttons.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {embedData.buttons.map((button, index) => (
                            <button
                              key={index}
                              disabled={button.disabled}
                              className={`px-4 py-1 rounded text-sm font-medium transition-colors ${
                                button.disabled
                                  ? 'bg-[#4f545c] text-[#72767d] cursor-not-allowed'
                                  : button.style === 'primary'
                                  ? 'bg-[#5865f2] hover:bg-[#4752c4] text-white'
                                  : button.style === 'secondary'
                                  ? 'bg-[#4f545c] hover:bg-[#40444b] text-white'
                                  : button.style === 'success'
                                  ? 'bg-[#57f287] hover:bg-[#4ac876] text-black'
                                  : button.style === 'danger'
                                  ? 'bg-[#ed4245] hover:bg-[#c13c3e] text-white'
                                  : button.style === 'link'
                                  ? 'bg-transparent hover:bg-[#40444b] text-[#00aff4] hover:underline'
                                  : 'bg-[#4f545c] hover:bg-[#40444b] text-white'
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
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function EmbedBuilderPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Chargement du builder...</p>
        </div>
      </div>
    }>
      <EmbedBuilderContent />
    </Suspense>
  )
}