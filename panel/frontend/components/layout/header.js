// components/layout/header.js
"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LogOut, Menu, LogIn } from "lucide-react"
import axios from "axios"

export function Header({ onMenuClick }) {
  const router = useRouter()
  const [user, setUser] = React.useState(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get('/api/auth/me', { withCredentials: true })
        setUser(response.data.user)
      } catch (error) {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [])

  const handleLogout = async () => {
    try {
      await axios.post('/api/auth/logout', {}, { withCredentials: true })
      setUser(null)
      router.push('/login')
    } catch (error) {
      console.error('Erreur lors de la déconnexion')
    }
  }

  const handleLogin = () => {
    window.location.href = '/api/auth/login'
  }

  return (
    <header className="sticky top-0 z-50 w-full card-glass border-b">
      <div className="flex h-16 items-center px-6 justify-between">
        <div className="mr-4 hidden md:flex">
          <Link className="mr-6 flex items-center space-x-2" href="/">
            <span className="text-lg font-bold text-gradient">
              Panel Bot Discord
            </span>
          </Link>
        </div>
        <Button
          variant="ghost"
          className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
          onClick={onMenuClick}
        >
          <Menu className="h-6 w-6" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
        <div className="flex flex-1 items-center justify-end space-x-4">
          {loading ? (
            <div className="h-10 w-10 rounded-full bg-white/10 animate-pulse" />
          ) : user ? (
            <div className="flex items-center space-x-3">
              {user.avatar && (
                <img
                  src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`}
                  alt={user.username}
                  className="h-10 w-10 rounded-full border-2 border-violet-500/50"
                />
              )}
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-white">{user.username}</p>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                title="Se déconnecter"
              >
                <LogOut className="h-5 w-5 text-red-400" />
              </button>
            </div>
          ) : (
            <Button onClick={handleLogin} className="btn-primary">
              <LogIn className="mr-2 h-4 w-4" />
              Connexion Discord
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}