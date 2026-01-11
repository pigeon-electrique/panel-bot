// components/embed/embed-builder.js
"use client"

import * as React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { ChannelSelector } from "./channel-selector"
import { TemplateSelector } from "./template-selector"
import { EmbedScheduler } from "./embed-scheduler"
import { EmbedSaveLoad } from "./embed-save-load"
import { EmbedSend } from "./embed-send"
import { Plus, Trash2, Eye } from "lucide-react"
import axios from "axios"

const defaultEmbed = {
  title: "",
  description: "",
  color: "#5865f2",
  footer: { text: "", icon_url: "" },
  image: { url: "" },
  thumbnail: { url: "" },
  author: { name: "", icon_url: "" },
  fields: [],
  buttons: []
}

const embedTemplates = {
  welcome: {
    title: "👋 Bienvenue !",
    description: "Bienvenue sur notre serveur Discord ! N'hésitez pas à lire les règles et à vous présenter.",
    color: "#00ff00",
    footer: { text: "Serveur Discord", icon_url: "" }
  },
  announcement: {
    title: "📢 Annonce Importante",
    description: "Une annonce importante va être faite...",
    color: "#ff6b6b",
    footer: { text: "Administration", icon_url: "" }
  },
  event: {
    title: "🎉 Événement",
    description: "Un nouvel événement est prévu !",
    color: "#4ecdc4",
    footer: { text: "Événements", icon_url: "" }
  }
}

export function EmbedBuilder() {
  const [embed, setEmbed] = useState(defaultEmbed)
  const [selectedChannel, setSelectedChannel] = useState("")
  const [savedEmbeds, setSavedEmbeds] = useState([])
  const [channels, setChannels] = useState([])
  const [isPreviewMode, setIsPreviewMode] = useState(false)
  const [schedule, setSchedule] = useState(null)
  const [sending, setSending] = useState(false)

  React.useEffect(() => {
    loadSavedEmbeds()
    loadChannels()
  }, [])

  const loadSavedEmbeds = async () => {
    try {
      const response = await axios.get('/api/embed/saved', { withCredentials: true })
      setSavedEmbeds(response.data.embeds)
    } catch (error) {
      console.error('Erreur lors du chargement des embeds sauvegardés')
    }
  }

  const loadChannels = async () => {
    try {
      const response = await axios.get('/api/embed/channels', { withCredentials: true })
      setChannels(response.data.channels)
    } catch (error) {
      console.error('Erreur lors du chargement des canaux')
    }
  }

  const updateEmbed = (field, value) => {
    setEmbed(prev => ({ ...prev, [field]: value }))
  }

  const updateNestedEmbed = (parent, field, value) => {
    setEmbed(prev => ({
      ...prev,
      [parent]: { ...prev[parent], [field]: value }
    }))
  }

  const addField = () => {
    setEmbed(prev => ({
      ...prev,
      fields: [...prev.fields, { name: "", value: "", inline: false }]
    }))
  }

  const updateField = (index, field, value) => {
    setEmbed(prev => ({
      ...prev,
      fields: prev.fields.map((f, i) => i === index ? { ...f, [field]: value } : f)
    }))
  }

  const removeField = (index) => {
    setEmbed(prev => ({
      ...prev,
      fields: prev.fields.filter((_, i) => i !== index)
    }))
  }

  const addButton = () => {
    setEmbed(prev => ({
      ...prev,
      buttons: [...prev.buttons, { label: "", url: "", style: "primary" }]
    }))
  }

  const updateButton = (index, field, value) => {
    setEmbed(prev => ({
      ...prev,
      buttons: prev.buttons.map((b, i) => i === index ? { ...b, [field]: value } : b)
    }))
  }

  const removeButton = (index) => {
    setEmbed(prev => ({
      ...prev,
      buttons: prev.buttons.filter((_, i) => i !== index)
    }))
  }

  const loadTemplate = (templateName) => {
    const template = embedTemplates[templateName]
    if (template) {
      setEmbed(prev => ({ ...prev, ...template }))
    }
  }

  const loadSavedEmbed = (savedEmbed) => {
    setEmbed(savedEmbed.data)
  }

  const handleSave = async (name) => {
    try {
      await axios.post('/api/embed/save', {
        name,
        data: embed
      }, { withCredentials: true })
      await loadSavedEmbeds()
      setShowSaveDialog(false)
    } catch (error) {
      console.error('Erreur lors de la sauvegarde')
    }
  }

  const handleSend = async () => {
    if (!selectedChannel) {
      alert('Veuillez sélectionner un salon')
      return
    }

    setSending(true)
    try {
      const payload = {
        embed,
        channelId: selectedChannel,
        schedule
      }

      await axios.post('/api/embed/send', payload, { withCredentials: true })
      alert('Embed envoyé avec succès !')
    } catch (error) {
      console.error('Erreur lors de l\'envoi:', error)
      alert('Erreur lors de l\'envoi de l\'embed')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Créateur d'Embed</h1>
          <p className="text-muted-foreground">Créez et envoyez des embeds Discord personnalisés</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant={isPreviewMode ? "default" : "outline"}
            onClick={() => setIsPreviewMode(!isPreviewMode)}
          >
            <Eye className="mr-2 h-4 w-4" />
            {isPreviewMode ? "Éditeur" : "Aperçu"}
          </Button>
        </div>
      </div>

      <div className={`grid gap-6 ${isPreviewMode ? 'md:grid-cols-2' : ''}`}>
        {/* Éditeur */}
        <div className={isPreviewMode ? '' : 'md:col-span-2'}>
          <Tabs defaultValue="basic" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Basique</TabsTrigger>
              <TabsTrigger value="advanced">Avancé</TabsTrigger>
              <TabsTrigger value="buttons">Boutons</TabsTrigger>
              <TabsTrigger value="send">Envoi</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Informations de base</CardTitle>
                  <CardDescription>Configurez le titre, description et couleur</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Titre</Label>
                    <Input
                      id="title"
                      value={embed.title}
                      onChange={(e) => updateEmbed('title', e.target.value)}
                      placeholder="Titre de l'embed"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={embed.description}
                      onChange={(e) => updateEmbed('description', e.target.value)}
                      placeholder="Description de l'embed"
                      rows={4}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="color">Couleur (Hex)</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="color"
                        value={embed.color}
                        onChange={(e) => updateEmbed('color', e.target.value)}
                        placeholder="#5865f2"
                      />
                      <input
                        type="color"
                        value={embed.color}
                        onChange={(e) => updateEmbed('color', e.target.value)}
                        className="w-12 h-10 border rounded"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <TemplateSelector onSelectTemplate={loadTemplate} />
            </TabsContent>

            <TabsContent value="advanced" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Éléments avancés</CardTitle>
                  <CardDescription>Images, auteur, footer et champs personnalisés</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Image principale</Label>
                      <Input
                        value={embed.image.url}
                        onChange={(e) => updateNestedEmbed('image', 'url', e.target.value)}
                        placeholder="URL de l'image"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Miniature</Label>
                      <Input
                        value={embed.thumbnail.url}
                        onChange={(e) => updateNestedEmbed('thumbnail', 'url', e.target.value)}
                        placeholder="URL de la miniature"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Label>Auteur</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        value={embed.author.name}
                        onChange={(e) => updateNestedEmbed('author', 'name', e.target.value)}
                        placeholder="Nom de l'auteur"
                      />
                      <Input
                        value={embed.author.icon_url}
                        onChange={(e) => updateNestedEmbed('author', 'icon_url', e.target.value)}
                        placeholder="URL de l'icône auteur"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Label>Footer</Label>
                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        value={embed.footer.text}
                        onChange={(e) => updateNestedEmbed('footer', 'text', e.target.value)}
                        placeholder="Texte du footer"
                      />
                      <Input
                        value={embed.footer.icon_url}
                        onChange={(e) => updateNestedEmbed('footer', 'icon_url', e.target.value)}
                        placeholder="URL de l'icône footer"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label>Champs personnalisés</Label>
                      <Button onClick={addField} size="sm">
                        <Plus className="mr-2 h-4 w-4" />
                        Ajouter
                      </Button>
                    </div>
                    {embed.fields.map((field, index) => (
                      <div key={index} className="grid grid-cols-12 gap-2 items-end">
                        <div className="col-span-3">
                          <Input
                            value={field.name}
                            onChange={(e) => updateField(index, 'name', e.target.value)}
                            placeholder="Nom"
                          />
                        </div>
                        <div className="col-span-6">
                          <Input
                            value={field.value}
                            onChange={(e) => updateField(index, 'value', e.target.value)}
                            placeholder="Valeur"
                          />
                        </div>
                        <div className="col-span-2">
                          <Select
                            value={field.inline ? "true" : "false"}
                            onValueChange={(value) => updateField(index, 'inline', value === "true")}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="false">Bloc</SelectItem>
                              <SelectItem value="true">Inline</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="col-span-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeField(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="buttons" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Boutons interactifs</CardTitle>
                  <CardDescription>Ajoutez des boutons à votre embed</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button onClick={addButton}>
                    <Plus className="mr-2 h-4 w-4" />
                    Ajouter un bouton
                  </Button>

                  {embed.buttons.map((button, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-3">
                        <Input
                          value={button.label}
                          onChange={(e) => updateButton(index, 'label', e.target.value)}
                          placeholder="Label du bouton"
                        />
                      </div>
                      <div className="col-span-5">
                        <Input
                          value={button.url}
                          onChange={(e) => updateButton(index, 'url', e.target.value)}
                          placeholder="URL du bouton"
                        />
                      </div>
                      <div className="col-span-3">
                        <Select
                          value={button.style}
                          onValueChange={(value) => updateButton(index, 'style', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="primary">Primaire</SelectItem>
                            <SelectItem value="secondary">Secondaire</SelectItem>
                            <SelectItem value="success">Succès</SelectItem>
                            <SelectItem value="danger">Danger</SelectItem>
                            <SelectItem value="link">Lien</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => removeButton(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="send" className="space-y-4">
              <EmbedSend
                channels={channels}
                onSend={handleSend}
                onSchedule={setSchedule}
                onSave={handleSave}
                onLoad={loadSavedEmbed}
                savedEmbeds={savedEmbeds}
                isLoading={sending}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Aperçu */}
        {isPreviewMode && (
          <div>
            <EmbedPreview embed={embed} />
          </div>
        )}
      </div>
    </div>
  )
}