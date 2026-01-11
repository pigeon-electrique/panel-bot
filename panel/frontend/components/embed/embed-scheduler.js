// components/embed/embed-scheduler.js
"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export function EmbedScheduler({ scheduled, onScheduledChange }) {
  const [enabled, setEnabled] = React.useState(scheduled?.enabled || false)
  const [date, setDate] = React.useState(scheduled?.date || '')
  const [time, setTime] = React.useState(scheduled?.time || '')

  const handleEnabledChange = (checked) => {
    setEnabled(checked)
    onScheduledChange({
      enabled: checked,
      date,
      time
    })
  }

  const handleDateChange = (value) => {
    setDate(value)
    onScheduledChange({
      enabled,
      date: value,
      time
    })
  }

  const handleTimeChange = (value) => {
    setTime(value)
    onScheduledChange({
      enabled,
      date,
      time: value
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Programmation</CardTitle>
        <CardDescription>Planifiez l'envoi de l'embed</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-2">
          <Switch
            id="schedule-enabled"
            checked={enabled}
            onCheckedChange={handleEnabledChange}
          />
          <Label htmlFor="schedule-enabled">Activer la programmation</Label>
        </div>

        {enabled && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="schedule-date">Date</Label>
              <Input
                id="schedule-date"
                type="date"
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="schedule-time">Heure</Label>
              <Input
                id="schedule-time"
                type="time"
                value={time}
                onChange={(e) => handleTimeChange(e.target.value)}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}