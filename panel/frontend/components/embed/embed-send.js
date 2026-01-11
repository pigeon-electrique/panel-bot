// components/embed/embed-send.js
"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChannelSelector } from "./channel-selector"
import { EmbedScheduler } from "./embed-scheduler"
import { EmbedSaveLoad } from "./embed-save-load"
import { Send, Clock } from "lucide-react"

export function EmbedSend({
  channels,
  onSend,
  onSchedule,
  onSave,
  onLoad,
  savedEmbeds,
  isLoading
}) {
  const [selectedChannel, setSelectedChannel] = React.useState('')
  const [scheduled, setScheduled] = React.useState({ enabled: false })

  const handleSend = () => {
    if (selectedChannel) {
      onSend(selectedChannel)
    }
  }

  const handleSchedule = (scheduleData) => {
    setScheduled(scheduleData)
    onSchedule(scheduleData)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Envoyer l'Embed</CardTitle>
        <CardDescription>Configurez l'envoi de votre embed</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <ChannelSelector
          channels={channels}
          selectedChannel={selectedChannel}
          onChannelSelect={setSelectedChannel}
        />

        <EmbedScheduler
          scheduled={scheduled}
          onScheduledChange={handleSchedule}
        />

        <div className="flex items-center justify-between">
          <EmbedSaveLoad
            onSave={onSave}
            onLoad={onLoad}
            savedEmbeds={savedEmbeds}
          />

          <Button
            onClick={handleSend}
            disabled={!selectedChannel || isLoading}
            className="ml-4"
          >
            {isLoading ? (
              <Clock className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Send className="w-4 h-4 mr-2" />
            )}
            {scheduled.enabled ? 'Programmer' : 'Envoyer'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}