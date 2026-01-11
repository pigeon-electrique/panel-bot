// app/dashboard/page.js
'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { MessageCircle, Headphones, Users, Activity, RefreshCw } from 'lucide-react'
import axios from 'axios'

export default function DashboardPage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState('24h')
  const [stats, setStats] = useState(null)
  const [botStatus, setBotStatus] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  // Vérifier l'authentification
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get('/api/auth/me', { withCredentials: true })
        setUser(response.data.user)
      } catch (error) {
        window.location.href = '/login'
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [])

  // Récupérer les stats
  useEffect(() => {
    if (user) {
      fetchStats()
      fetchBotStatus()
    }
  }, [user, period])

  const fetchStats = async () => {
    try {
      const response = await axios.get('/api/stats/dashboard', {
        params: { period },
        withCredentials: true
      })
      setStats(response.data)
    } catch (error) {
      console.error('Erreur stats:', error)
    }
  }

  const fetchBotStatus = async () => {
    try {
      const response = await axios.get('/api/stats/bot-status', {
        withCredentials: true
      })
      setBotStatus(response.data)
    } catch (error) {
      console.error('Erreur bot status:', error)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await Promise.all([fetchStats(), fetchBotStatus()])
    setRefreshing(false)
  }

  const handleLogout = async () => {
    try {
      await axios.post('/api/auth/logout', {}, { withCredentials: true })
      window.location.href = '/login'
    } catch (error) {
      console.error('Erreur logout:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Chargement du tableau de bord...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tableau de Bord</h1>
          <p className="text-muted-foreground">Bienvenue, {user.username}!</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button 
            onClick={handleRefresh} 
            disabled={refreshing} 
            variant="outline" 
            size="sm"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Actualiser
          </Button>
        </div>
      </div>

      {/* Sélecteur de période */}
      <div className="flex gap-2 flex-wrap">
        {['24h', '7d', '30d'].map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              period === p
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                : 'bg-card text-foreground border border-border hover:bg-muted'
            }`}
          >
            {p === '24h' ? '24 heures' : p === '7d' ? '7 jours' : '30 jours'}
          </button>
        ))}
      </div>

      {/* Statut du bot */}
      {botStatus && (
        <Card className="border-l-4 border-l-green-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              Statut du bot
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Statut</p>
                <p className={`text-lg font-bold ${botStatus.status === 'online' ? 'text-green-500' : 'text-red-500'}`}>
                  {botStatus.status === 'online' ? '🟢 En ligne' : '🔴 Hors ligne'}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Dernière mise à jour</p>
                <p className="text-lg font-bold">{botStatus.minutesSinceUpdate} min</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cartes de stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Carte Messages */}
          <Card className="card-glass">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                Messages
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.stats.totalMessages}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {period === '24h' ? 'Aujourd\'hui' : period === '7d' ? 'Cette semaine' : 'Ce mois'}
              </p>
            </CardContent>
          </Card>

          {/* Carte Temps vocal */}
          <Card className="card-glass">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Headphones className="h-4 w-4" />
                Temps vocal
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.stats.totalVoiceDuration} min</div>
              <p className="text-xs text-muted-foreground mt-1">
                {Math.round(stats.stats.totalVoiceDuration / 60)}h au total
              </p>
            </CardContent>
          </Card>

          {/* Carte Membres */}
          <Card className="card-glass">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4" />
                Membres
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.stats.avgMembers}</div>
              <p className="text-xs text-muted-foreground mt-1">Moyenne</p>
            </CardContent>
          </Card>

          {/* Carte Activité */}
          <Card className="card-glass">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Activité
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.charts.messages.length + stats.charts.voice.length}
              </div>
              <p className="text-xs text-muted-foreground mt-1">Périodes avec données</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Graphiques */}
      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Graphique Messages */}
          <Card className="card-glass">
            <CardHeader>
              <CardTitle>Messages</CardTitle>
              <CardDescription>Nombre de messages par heure</CardDescription>
            </CardHeader>
            <CardContent>
              {stats.charts.messages.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={stats.charts.messages}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis 
                      dataKey="x" 
                      stroke="rgba(255,255,255,0.5)"
                      style={{ fontSize: '12px' }}
                      tick={{ angle: -45, textAnchor: 'end', height: 80 }}
                    />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Bar dataKey="y" fill="url(#colorMessages)" name="Messages" />
                    <defs>
                      <linearGradient id="colorMessages" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#ec4899" stopOpacity={0.3} />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground py-8">Aucune donnée disponible</p>
              )}
            </CardContent>
          </Card>

          {/* Graphique Temps vocal */}
          <Card className="card-glass">
            <CardHeader>
              <CardTitle>Temps vocal</CardTitle>
              <CardDescription>Durée cumulée du vocal par heure (en minutes)</CardDescription>
            </CardHeader>
            <CardContent>
              {stats.charts.voice.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={stats.charts.voice}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                    <XAxis 
                      dataKey="x" 
                      stroke="rgba(255,255,255,0.5)"
                      style={{ fontSize: '12px' }}
                      tick={{ angle: -45, textAnchor: 'end', height: 80 }}
                    />
                    <YAxis stroke="rgba(255,255,255,0.5)" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', border: '1px solid rgba(255,255,255,0.1)' }}
                      labelStyle={{ color: '#fff' }}
                      formatter={(value) => `${value} min`}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="y" 
                      stroke="url(#colorVoice)" 
                      dot={false}
                      strokeWidth={2}
                      name="Temps vocal"
                    />
                    <defs>
                      <linearGradient id="colorVoice" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#06b6d4" stopOpacity={1} />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity={1} />
                      </linearGradient>
                    </defs>
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-center text-muted-foreground py-8">Aucune donnée disponible</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Top Membres */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Top Messages */}
          <Card className="card-glass">
            <CardHeader>
              <CardTitle>Top 5 - Messages</CardTitle>
              <CardDescription>Membres les plus actifs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.stats.topMessage && stats.stats.topMessage.length > 0 ? (
                  stats.stats.topMessage.map((member, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="font-medium">#{index + 1} <span className="text-muted-foreground">({member.userId})</span></span>
                      <span className="font-bold text-purple-400">{member.count} msg</span>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-4">Aucune donnée</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Top Vocal */}
          <Card className="card-glass">
            <CardHeader>
              <CardTitle>Top 5 - Temps vocal</CardTitle>
              <CardDescription>Membres les plus actifs en vocal</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats.stats.topVoice && stats.stats.topVoice.length > 0 ? (
                  stats.stats.topVoice.map((member, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="font-medium">#{index + 1} <span className="text-muted-foreground">({member.userId})</span></span>
                      <span className="font-bold text-cyan-400">{Math.round(member.duration / 60)}h</span>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-4">Aucune donnée</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}