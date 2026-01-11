// components/historique/period-selector.js
"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calendar, Clock, TrendingUp } from "lucide-react"

export function PeriodSelector({ period, onPeriodChange, customRange, onCustomRangeChange }) {
  const periods = [
    { key: '24h', label: '24h', icon: Clock },
    { key: 'week', label: 'Semaine', icon: TrendingUp },
    { key: 'month', label: 'Mois', icon: Calendar },
    { key: 'custom', label: 'Personnalisée', icon: Calendar }
  ]

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-wrap gap-2 mb-4">
          {periods.map(({ key, label, icon: Icon }) => (
            <Button
              key={key}
              variant={period === key ? "default" : "outline"}
              size="sm"
              onClick={() => onPeriodChange(key)}
              className="flex items-center gap-2"
            >
              <Icon className="h-4 w-4" />
              {label}
            </Button>
          ))}
        </div>

        {period === 'custom' && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-date">Date début</Label>
              <Input
                id="start-date"
                type="date"
                value={customRange.start}
                onChange={(e) => onCustomRangeChange({ ...customRange, start: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-date">Date fin</Label>
              <Input
                id="end-date"
                type="date"
                value={customRange.end}
                onChange={(e) => onCustomRangeChange({ ...customRange, end: e.target.value })}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}