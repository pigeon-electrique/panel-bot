// components/dashboard/stats-cards.js
"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, Users, MessageSquare, Mic, TrendingUp, TrendingDown } from "lucide-react"

export function StatsCards({ stats }) {
  const cards = [
    {
      title: "Statut du Bot",
      value: stats.botStatus,
      description: "État actuel",
      icon: Activity,
      color: stats.botStatus === "En ligne" ? "text-green-500" : "text-red-500",
    },
    {
      title: "Membres",
      value: stats.members.toLocaleString(),
      description: `+${stats.membersChange} cette semaine`,
      icon: Users,
      trend: stats.membersChange > 0 ? TrendingUp : TrendingDown,
      trendColor: stats.membersChange > 0 ? "text-green-500" : "text-red-500",
    },
    {
      title: "Messages",
      value: stats.messages.toLocaleString(),
      description: `+${stats.messagesChange} cette période`,
      icon: MessageSquare,
      trend: stats.messagesChange > 0 ? TrendingUp : TrendingDown,
      trendColor: stats.messagesChange > 0 ? "text-green-500" : "text-red-500",
    },
    {
      title: "Temps Vocal",
      value: `${Math.floor(stats.voiceTime / 3600)}h ${Math.floor((stats.voiceTime % 3600) / 60)}m`,
      description: `+${Math.floor(stats.voiceTimeChange / 3600)}h cette période`,
      icon: Mic,
      trend: stats.voiceTimeChange > 0 ? TrendingUp : TrendingDown,
      trendColor: stats.voiceTimeChange > 0 ? "text-green-500" : "text-red-500",
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
            <card.icon className={`h-4 w-4 ${card.color || "text-muted-foreground"}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {card.trend && <card.trend className={`mr-1 h-3 w-3 ${card.trendColor}`} />}
              {card.description}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}