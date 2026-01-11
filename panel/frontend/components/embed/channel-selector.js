// components/embed/channel-selector.js
"use client"

import * as React from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Hash, Volume2, Users } from "lucide-react"
import axios from "axios"

export function ChannelSelector({ selectedChannel, onChannelChange }) {
  const [channels, setChannels] = React.useState([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const fetchChannels = async () => {
      try {
        const response = await axios.get('/api/embed/channels', { withCredentials: true })
        setChannels(response.data.channels)
      } catch (error) {
        console.error('Erreur lors du chargement des salons')
      } finally {
        setLoading(false)
      }
    }

    fetchChannels()
  }, [])

  const getChannelIcon = (type) => {
    switch (type) {
      case 'text': return <Hash className="w-4 h-4" />
      case 'voice': return <Volume2 className="w-4 h-4" />
      case 'category': return <Users className="w-4 h-4" />
      default: return <Hash className="w-4 h-4" />
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="channel">Salon Discord</Label>
      <Select value={selectedChannel} onValueChange={onChannelChange} disabled={loading}>
        <SelectTrigger>
          <SelectValue placeholder={loading ? "Chargement..." : "Sélectionnez un salon"} />
        </SelectTrigger>
        <SelectContent>
          {channels.map((channel) => (
            <SelectItem key={channel.id} value={channel.id}>
              <div className="flex items-center space-x-2">
                {getChannelIcon(channel.type)}
                <span>{channel.name}</span>
                {channel.type === 'voice' && (
                  <span className="text-xs text-muted-foreground">
                    ({channel.userLimit || '∞'} utilisateurs)
                  </span>
                )}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}