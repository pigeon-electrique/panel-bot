// components/historique/top-members.js
"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Trophy, Medal, Award } from "lucide-react"

export function TopMembers({ members, period }) {
  if (!members || members.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Top Membres RAS</CardTitle>
          <CardDescription>Aucun membre trouvé pour cette période</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const getRankIcon = (index) => {
    switch (index) {
      case 0: return <Trophy className="h-4 w-4 text-yellow-500" />
      case 1: return <Medal className="h-4 w-4 text-gray-400" />
      case 2: return <Award className="h-4 w-4 text-amber-600" />
      default: return null
    }
  }

  const getRankColor = (index) => {
    switch (index) {
      case 0: return "bg-yellow-500"
      case 1: return "bg-gray-400"
      case 2: return "bg-amber-600"
      default: return "bg-muted"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Membres RAS</CardTitle>
        <CardDescription>
          Membres les plus actifs en RAS - {period === '24h' ? '24h' : period === 'week' ? 'Semaine' : period === 'month' ? 'Mois' : 'Période'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {members.slice(0, 10).map((member, index) => (
            <div key={member.id} className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${getRankColor(index)}`}>
                  {index + 1}
                </div>
                {getRankIcon(index)}
              </div>

              <Avatar className="h-10 w-10">
                <AvatarImage src={member.avatar} alt={member.username} />
                <AvatarFallback>{member.username?.charAt(0)?.toUpperCase()}</AvatarFallback>
              </Avatar>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {member.username}
                  {member.discriminator && member.discriminator !== '0' ? `#${member.discriminator}` : ''}
                </p>
                <p className="text-xs text-muted-foreground">
                  {member.rasCount} RAS
                </p>
              </div>

              <Badge variant="secondary">
                #{index + 1}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}