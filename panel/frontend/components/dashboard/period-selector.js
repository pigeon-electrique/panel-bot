// components/dashboard/period-selector.js
"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Calendar } from "lucide-react"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

const periods = [
  { label: "24h", value: "24h" },
  { label: "7 jours", value: "7d" },
  { label: "30 jours", value: "30d" },
  { label: "Personnalisé", value: "custom" },
]

export function PeriodSelector({ selectedPeriod, onPeriodChange, customDates, onCustomDatesChange }) {
  return (
    <div className="flex items-center space-x-2">
      {periods.map((period) => (
        <Button
          key={period.value}
          variant={selectedPeriod === period.value ? "default" : "outline"}
          size="sm"
          onClick={() => onPeriodChange(period.value)}
        >
          {period.label}
        </Button>
      ))}
      {selectedPeriod === "custom" && (
        <div className="flex items-center space-x-2 ml-4">
          <input
            type="date"
            value={customDates.start}
            onChange={(e) => onCustomDatesChange({ ...customDates, start: e.target.value })}
            className="px-3 py-2 border border-input rounded-md bg-background text-sm"
          />
          <span className="text-sm text-muted-foreground">à</span>
          <input
            type="date"
            value={customDates.end}
            onChange={(e) => onCustomDatesChange({ ...customDates, end: e.target.value })}
            className="px-3 py-2 border border-input rounded-md bg-background text-sm"
          />
        </div>
      )}
    </div>
  )
}