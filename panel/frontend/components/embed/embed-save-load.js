// components/embed/embed-save-load.js
"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Save, FolderOpen } from "lucide-react"

export function EmbedSaveLoad({ onSave, onLoad, savedEmbeds = [] }) {
  const [saveName, setSaveName] = React.useState('')
  const [isSaveDialogOpen, setIsSaveDialogOpen] = React.useState(false)
  const [isLoadDialogOpen, setIsLoadDialogOpen] = React.useState(false)

  const handleSave = () => {
    if (saveName.trim()) {
      onSave(saveName.trim())
      setSaveName('')
      setIsSaveDialogOpen(false)
    }
  }

  const handleLoad = (embed) => {
    onLoad(embed)
    setIsLoadDialogOpen(false)
  }

  return (
    <div className="flex gap-2">
      <Dialog open={isSaveDialogOpen} onOpenChange={setIsSaveDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Save className="w-4 h-4 mr-2" />
            Sauvegarder
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sauvegarder l'Embed</DialogTitle>
            <DialogDescription>
              Donnez un nom à votre embed pour le sauvegarder.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="save-name">Nom</Label>
              <Input
                id="save-name"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="Mon embed personnalisé"
              />
            </div>
            <Button onClick={handleSave} className="w-full">
              Sauvegarder
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isLoadDialogOpen} onOpenChange={setIsLoadDialogOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <FolderOpen className="w-4 h-4 mr-2" />
            Charger
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Charger un Embed</DialogTitle>
            <DialogDescription>
              Sélectionnez un embed sauvegardé à charger.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {savedEmbeds.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                Aucun embed sauvegardé
              </p>
            ) : (
              savedEmbeds.map((embed) => (
                <Button
                  key={embed.id}
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => handleLoad(embed)}
                >
                  {embed.name}
                </Button>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}