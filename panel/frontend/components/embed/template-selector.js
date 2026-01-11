// components/embed/template-selector.js
"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

const templates = [
  {
    id: 'welcome',
    name: 'Bienvenue',
    description: 'Message de bienvenue pour les nouveaux membres',
    preview: {
      title: '👋 Bienvenue !',
      description: 'Bienvenue sur notre serveur Discord !',
      color: '#00ff00'
    }
  },
  {
    id: 'announcement',
    name: 'Annonce',
    description: 'Pour les annonces importantes',
    preview: {
      title: '📢 Annonce Importante',
      description: 'Une annonce importante va être faite...',
      color: '#ff6b6b'
    }
  },
  {
    id: 'event',
    name: 'Événement',
    description: 'Annonce d\'événement',
    preview: {
      title: '🎉 Événement',
      description: 'Un nouvel événement est prévu !',
      color: '#4ecdc4'
    }
  },
  {
    id: 'rules',
    name: 'Règles',
    description: 'Message des règles du serveur',
    preview: {
      title: '📋 Règles du Serveur',
      description: 'Veuillez respecter ces règles...',
      color: '#ffa500'
    }
  }
]

export function TemplateSelector({ onSelectTemplate }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Templates</CardTitle>
        <CardDescription>Choisissez un template pour commencer</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {templates.map((template) => (
            <div
              key={template.id}
              className="border rounded-lg p-4 cursor-pointer hover:bg-accent transition-colors"
              onClick={() => onSelectTemplate(template.id)}
            >
              <div
                className="w-full h-16 rounded mb-2"
                style={{ backgroundColor: template.preview.color }}
              />
              <h4 className="font-semibold">{template.name}</h4>
              <p className="text-sm text-muted-foreground">{template.description}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}