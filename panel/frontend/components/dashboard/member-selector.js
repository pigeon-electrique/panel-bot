// components/dashboard/member-selector.js
"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Search, Users } from "lucide-react"

export function MemberSelector({ selectedMember, onMemberChange, members }) {
  const [searchTerm, setSearchTerm] = React.useState("")
  const [isOpen, setIsOpen] = React.useState(false)

  const filteredMembers = members.filter(member =>
    member.username.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSelect = (member) => {
    onMemberChange(member)
    setIsOpen(false)
    setSearchTerm("")
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-[200px] justify-start">
          <Users className="mr-2 h-4 w-4" />
          {selectedMember ? selectedMember.username : "Sélectionner un membre"}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[300px] p-2">
        <div className="relative mb-2">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher un membre..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <div className="max-h-[200px] overflow-y-auto">
          {filteredMembers.length > 0 ? (
            filteredMembers.map((member) => (
              <DropdownMenuItem
                key={member.id}
                onClick={() => handleSelect(member)}
                className="cursor-pointer"
              >
                <div className="flex items-center space-x-2">
                  <img
                    src={member.avatar || "/default-avatar.png"}
                    alt={member.username}
                    className="w-6 h-6 rounded-full"
                  />
                  <span>{member.username}</span>
                  {member.discriminator && (
                    <span className="text-muted-foreground">#{member.discriminator}</span>
                  )}
                </div>
              </DropdownMenuItem>
            ))
          ) : (
            <div className="text-center text-muted-foreground py-4">
              Aucun membre trouvé
            </div>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}