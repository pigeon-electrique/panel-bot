// components/dashboard/top-members.js
"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, Mic } from "lucide-react"

export function TopMembers({ topMessageMembers, topVoiceMembers }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <MessageSquare className="mr-2 h-5 w-5" />
            Top Messages
          </CardTitle>
          <CardDescription>Membres les plus actifs en messages</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topMessageMembers.map((member, index) => (
              <div key={member.id} className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="w-6 h-6 p-0 flex items-center justify-center">
                    {index + 1}
                  </Badge>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={member.avatar} alt={member.username} />
                    <AvatarFallback>{member.username.charAt(0)}</AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{member.username}</p>
                  <p className="text-xs text-muted-foreground">{member.messages} messages</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Mic className="mr-2 h-5 w-5" />
            Top Vocal
          </CardTitle>
          <CardDescription>Membres les plus actifs en vocal</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topVoiceMembers.map((member, index) => (
              <div key={member.id} className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="w-6 h-6 p-0 flex items-center justify-center">
                    {index + 1}
                  </Badge>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={member.avatar} alt={member.username} />
                    <AvatarFallback>{member.username.charAt(0)}</AvatarFallback>
                  </Avatar>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{member.username}</p>
                  <p className="text-xs text-muted-foreground">
                    {Math.floor(member.voiceTime / 3600)}h {Math.floor((member.voiceTime % 3600) / 60)}m
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}