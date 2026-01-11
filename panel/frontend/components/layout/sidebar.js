// components/layout/sidebar.js
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Home,
  Search,
  FileText,
  BarChart3,
  History,
  Settings,
  Terminal,
  Users,
  UserCheck,
  Shield,
  FileSearch,
} from "lucide-react"

const sidebarItems = [
  {
    title: "Home",
    href: "/",
    icon: Home,
  },
  {
    title: "Search",
    href: "/search",
    icon: Search,
  },
  {
    title: "Embed",
    href: "/embed",
    icon: FileText,
  },
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: BarChart3,
  },
  {
    title: "Historique/RAS",
    href: "/history",
    icon: History,
  },
  {
    title: "Setup",
    href: "/setup",
    icon: Settings,
  },
  {
    title: "Commandes",
    href: "/commands",
    icon: Terminal,
  },
  {
    title: "Recrutement",
    href: "/recruitment",
    icon: Users,
  },
  {
    title: "Effectif",
    href: "/effectif",
    icon: UserCheck,
  },
  {
    title: "Roles",
    href: "/roles",
    icon: Shield,
  },
  {
    title: "Audit Log",
    href: "/audit",
    icon: FileSearch,
  },
]

export function Sidebar({ className }) {
  const pathname = usePathname()

  return (
    <div className={cn("pb-12", className)}>
      <div className="space-y-4 py-4">
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">
            Panel Bot Discord
          </h2>
          <div className="space-y-1">
            {sidebarItems.map((item) => (
              <Button
                key={item.href}
                variant={pathname === item.href ? "secondary" : "ghost"}
                className="w-full justify-start"
                asChild
              >
                <Link href={item.href}>
                  <item.icon className="mr-2 h-4 w-4" />
                  {item.title}
                </Link>
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}