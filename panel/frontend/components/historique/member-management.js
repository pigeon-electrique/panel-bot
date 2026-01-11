// components/historique/member-management.js
"use client"

import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Search, RotateCcw, User } from "lucide-react"

export function MemberManagement({ members, onResetMember, onSearchChange, searchTerm }) {
  const [selectedMember, setSelectedMember] = React.useState("")

  const filteredMembers = React.useMemo(() => {
    if (!members) return []
    return members.filter(member =>
      member.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.id === searchTerm
    )
  }, [members, searchTerm])

  const handleReset = () => {
    if (selectedMember && onResetMember) {
      onResetMember(selectedMember)
      setSelectedMember("")
    }
  }

  const selectedMemberData = members?.find(m => m.id === selectedMember)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Gestion des Membres</CardTitle>
        <CardDescription>Rechercher et gérer les compteurs RAS des membres</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="member-search">Rechercher un membre</Label>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              id="member-search"
              placeholder="Nom d'utilisateur ou ID..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="member-select">Sélectionner un membre</Label>
          <Select value={selectedMember} onValueChange={setSelectedMember}>
            <SelectTrigger>
              <SelectValue placeholder="Choisir un membre..." />
            </SelectTrigger>
            <SelectContent>
              {filteredMembers.slice(0, 50).map((member) => (
                <SelectItem key={member.id} value={member.id}>
                  <div className="flex items-center space-x-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage src={member.avatar} alt={member.username} />
                      <AvatarFallback className="text-xs">
                        {member.username?.charAt(0)?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span>{member.username}</span>
                    <Badge variant="secondary" className="text-xs">
                      {member.rasCount} RAS
                    </Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {selectedMemberData && (
          <div className="flex items-center space-x-4 p-4 bg-muted rounded-lg">
            <Avatar className="h-12 w-12">
              <AvatarImage src={selectedMemberData.avatar} alt={selectedMemberData.username} />
              <AvatarFallback>
                {selectedMemberData.username?.charAt(0)?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="font-medium">{selectedMemberData.username}</p>
              <p className="text-sm text-muted-foreground">
                {selectedMemberData.rasCount} RAS effectués
              </p>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleReset}
              className="flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Reset RAS
            </Button>
          </div>
        )}

        <div className="text-sm text-muted-foreground">
          <User className="inline h-4 w-4 mr-1" />
          {filteredMembers.length} membre(s) trouvé(s)
        </div>
      </CardContent>
    </Card>
  )
}