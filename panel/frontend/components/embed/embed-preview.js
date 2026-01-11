// components/embed/embed-preview.js
"use client"

import * as React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export function EmbedPreview({ embed }) {
  const getButtonVariant = (style) => {
    switch (style) {
      case 'primary': return 'default'
      case 'secondary': return 'secondary'
      case 'success': return 'default'
      case 'danger': return 'destructive'
      case 'link': return 'link'
      default: return 'default'
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Aperçu Discord</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="max-w-md mx-auto bg-[#36393f] rounded-lg p-4 text-white">
          {/* Header avec avatar et nom */}
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-10 h-10 bg-[#5865f2] rounded-full flex items-center justify-center">
              <span className="text-white font-bold">B</span>
            </div>
            <div>
              <div className="font-semibold text-white">Bot Name</div>
              <div className="text-xs text-gray-400">Today at 12:00</div>
            </div>
          </div>

          {/* Embed */}
          <div
            className="rounded-lg border-l-4 p-4"
            style={{ borderLeftColor: embed.color }}
          >
            {/* Author */}
            {embed.author.name && (
              <div className="flex items-center space-x-2 mb-2">
                {embed.author.icon_url && (
                  <img
                    src={embed.author.icon_url}
                    alt="Author"
                    className="w-6 h-6 rounded-full"
                  />
                )}
                <span className="font-semibold text-sm">{embed.author.name}</span>
              </div>
            )}

            {/* Title */}
            {embed.title && (
              <h3 className="font-bold text-lg mb-2">{embed.title}</h3>
            )}

            {/* Description */}
            {embed.description && (
              <p className="text-sm mb-4 whitespace-pre-wrap">{embed.description}</p>
            )}

            {/* Thumbnail */}
            {embed.thumbnail.url && (
              <img
                src={embed.thumbnail.url}
                alt="Thumbnail"
                className="w-20 h-20 rounded-lg float-right ml-4 mb-4"
              />
            )}

            {/* Fields */}
            {embed.fields.length > 0 && (
              <div className="space-y-2 mb-4">
                {embed.fields.map((field, index) => (
                  <div
                    key={index}
                    className={`bg-[#2f3136] rounded p-2 ${field.inline ? 'inline-block w-1/2 mr-2' : 'w-full'}`}
                  >
                    <div className="font-semibold text-sm">{field.name}</div>
                    <div className="text-sm">{field.value}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Image */}
            {embed.image.url && (
              <img
                src={embed.image.url}
                alt="Embed image"
                className="w-full rounded-lg mb-4"
              />
            )}

            {/* Footer */}
            {embed.footer.text && (
              <div className="flex items-center space-x-2 text-xs text-gray-400">
                {embed.footer.icon_url && (
                  <img
                    src={embed.footer.icon_url}
                    alt="Footer icon"
                    className="w-4 h-4 rounded-full"
                  />
                )}
                <span>{embed.footer.text}</span>
              </div>
            )}
          </div>

          {/* Buttons */}
          {embed.buttons.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {embed.buttons.map((button, index) => (
                <Button
                  key={index}
                  variant={getButtonVariant(button.style)}
                  size="sm"
                  className="text-xs"
                  disabled
                >
                  {button.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}