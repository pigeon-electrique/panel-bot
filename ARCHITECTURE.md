# Architecture du Panel Web - Bot Discord

## 1. Architecture Globale (Schéma Logique)

```
┌─────────────────────────────────────────────────────────────┐
│                     Pterodactyl Server                       │
│                      (Port 3006 exposé)                      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
        ┌─────────────────────────────────────────┐
        │         Reverse Proxy (Nginx)            │
        │    Routing: /api/* → Backend             │
        │    Routing: /* → Frontend                │
        └─────────────────────────────────────────┘
                    │                    │
         ┌──────────┴──────────┐        │
         │                     │        │
         ▼                     ▼        ▼
┌──────────────┐     ┌──────────────┐  ┌──────────────┐
│   Frontend   │     │   Backend    │  │  Bot Discord │
│   Next.js    │     │   Fastify    │  │  discord.js  │
│   (SSR/SSG)  │     │   (API REST) │  │              │
└──────────────┘     └──────────────┘  └──────────────┘
         │                     │              │
         │                     │              │
         │                     ▼              │
         │              ┌──────────────┐      │
         │              │   SQLite     │      │
         │              │   (local.db) │      │
         │              └──────────────┘      │
         │                                    │
         └──────────────┬─────────────────────┘
                        │
                        ▼
            ┌───────────────────────┐
            │   Communication       │
            │   (WebSocket/HTTP)    │
            └───────────────────────┘
```

### Composants Principaux

1. **Frontend (Next.js)**
   - Application React avec SSR/SSG
   - Pages : Dashboard, Configuration, Logs, Statistiques
   - Authentification via Discord OAuth2
   - Communication avec l'API via fetch/axios

2. **Backend (Fastify)**
   - API REST sur `/api/*`
   - Authentification JWT
   - Gestion de la base de données SQLite
   - Endpoints sécurisés pour la configuration du bot

3. **Bot Discord (discord.js)**
   - Application Discord indépendante
   - Communication avec le backend via HTTP (fetch) ou WebSocket
   - Stockage des données dans SQLite (partagé ou via API)

4. **Base de Données (SQLite)**
   - Fichier unique : `database.db`
   - Tables : users, guilds, config, logs, stats, modules
   - Accès partagé entre backend et bot (avec gestion des verrous)

5. **Reverse Proxy (Nginx)**
   - Routing intelligent
   - Un seul port exposé (3006)
   - SSL/TLS si nécessaire

---

## 2. Un Seul Port pour Frontend + Backend

### Solution : Reverse Proxy avec Routing

Le reverse proxy (Nginx) intercepte toutes les requêtes sur le port 3006 et les route selon l'URL :

```
Port 3006 (exposé)
    │
    ▼
Nginx Reverse Proxy
    │
    ├── /api/* → Backend Fastify (port interne, ex: 3001)
    │
    └── /* → Frontend Next.js (port interne, ex: 3000)
```

### Configuration Nginx (Conceptuel)

```
Location /api/* → Proxy vers localhost:3001 (Backend)
Location /* → Proxy vers localhost:3000 (Frontend)
```

### Alternative : Next.js API Routes + Custom Server

Si on veut éviter Nginx, on peut utiliser Next.js avec un custom server Fastify intégré, mais cette approche est plus complexe et moins propre pour la séparation frontend/backend.

**Recommandation** : Utiliser Nginx pour une séparation claire et une meilleure maintenabilité.

---

## 3. Structure de Dossiers Complète

```
bot-discord-panel/
│
├── frontend/                          # Application Next.js
│   ├── app/                           # App Router (Next.js 13+)
│   │   ├── (auth)/                    # Routes d'authentification
│   │   │   ├── login/
│   │   │   └── callback/
│   │   ├── (dashboard)/               # Routes protégées
│   │   │   ├── layout.tsx             # Layout avec sidebar
│   │   │   ├── page.tsx               # Dashboard principal
│   │   │   ├── modules/               # Gestion des modules
│   │   │   ├── config/                # Configuration
│   │   │   ├── logs/                  # Logs
│   │   │   └── stats/                 # Statistiques
│   │   └── layout.tsx                 # Layout racine
│   ├── components/                    # Composants React
│   │   ├── ui/                        # Composants shadcn/ui
│   │   ├── layout/                    # Sidebar, Header
│   │   ├── dashboard/                 # Composants dashboard
│   │   ├── modules/                   # Composants modules
│   │   └── config/                    # Composants config
│   ├── lib/                           # Utilitaires
│   │   ├── api.ts                     # Client API
│   │   ├── auth.ts                    # Gestion auth
│   │   └── utils.ts                   # Utilitaires
│   ├── public/                        # Assets statiques
│   ├── styles/                        # Styles globaux
│   ├── types/                         # Types TypeScript
│   ├── package.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── backend/                           # API Fastify
│   ├── src/
│   │   ├── routes/                    # Routes API
│   │   │   ├── auth.ts                # /api/auth/*
│   │   │   ├── dashboard.ts           # /api/dashboard/*
│   │   │   ├── modules.ts             # /api/modules/*
│   │   │   ├── config.ts              # /api/config/*
│   │   │   ├── logs.ts                # /api/logs/*
│   │   │   └── stats.ts               # /api/stats/*
│   │   ├── middleware/                # Middleware
│   │   │   ├── auth.ts                # Vérification JWT
│   │   │   └── admin.ts               # Vérification admin
│   │   ├── services/                  # Logique métier
│   │   │   ├── discord.ts             # Discord OAuth2
│   │   │   ├── database.ts            # Gestion SQLite
│   │   │   ├── bot.ts                 # Communication bot
│   │   │   └── logger.ts              # Logging
│   │   ├── models/                    # Modèles de données
│   │   │   ├── user.ts
│   │   │   ├── guild.ts
│   │   │   ├── config.ts
│   │   │   └── log.ts
│   │   ├── utils/                     # Utilitaires
│   │   │   ├── jwt.ts
│   │   │   └── errors.ts
│   │   └── server.ts                  # Point d'entrée Fastify
│   ├── database/
│   │   ├── schema.sql                 # Schéma SQLite
│   │   └── migrations/                # Migrations (optionnel)
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── bot/                               # Bot Discord
│   ├── src/
│   │   ├── commands/                  # Commandes slash
│   │   ├── events/                    # Événements Discord
│   │   ├── modules/                   # Modules du bot
│   │   ├── services/                  # Services
│   │   │   ├── api-client.ts          # Client API backend
│   │   │   └── database.ts            # Accès DB (via API ou direct)
│   │   └── index.ts                   # Point d'entrée
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── shared/                            # Code partagé (optionnel)
│   └── types/                         # Types TypeScript partagés
│
├── nginx/                             # Configuration Nginx
│   └── nginx.conf                     # Configuration reverse proxy
│
├── scripts/                           # Scripts utilitaires
│   ├── setup.sh                       # Installation
│   ├── start.sh                       # Démarrage
│   └── migrate.sh                     # Migrations DB
│
├── .env.example                       # Variables d'environnement
├── docker-compose.yml                 # Si utilisation Docker (optionnel)
├── README.md
└── ARCHITECTURE.md                    # Ce fichier
```

### Points Importants

- **Séparation claire** : frontend, backend, bot sont des dossiers indépendants
- **SQLite partagé** : fichier `database.db` accessible par backend et bot
- **Types partagés** : dossier `shared/types` pour éviter la duplication
- **Configuration centralisée** : `.env` à la racine ou par composant

---

## 4. Communication Bot Discord ↔ API Panel

### Approches Possibles

#### Option 1 : Bot → Backend via HTTP (Recommandé)

Le bot fait des requêtes HTTP vers l'API du backend pour :
- Récupérer la configuration
- Enregistrer des logs
- Mettre à jour les statistiques
- Vérifier les permissions

**Avantages** :
- Séparation claire des responsabilités
- Le backend contrôle l'accès aux données
- Pas de conflits d'accès à la base de données

**Flux** :
```
Bot Discord → HTTP Request → Backend API → SQLite
                                  ↓
                           Vérification JWT/Token
                                  ↓
                           Retour de données
```

#### Option 2 : Accès Direct à SQLite (Simple mais moins sécurisé)

Le bot et le backend accèdent directement à SQLite.

**Avantages** :
- Plus rapide (pas de overhead HTTP)
- Plus simple à implémenter

**Inconvénients** :
- Risque de conflits d'accès (SQLite n'est pas optimisé pour la concurrence)
- Pas de couche de sécurité centralisée
- Duplication de la logique d'accès

**Flux** :
```
Bot Discord → SQLite (avec verrous)
Backend API → SQLite (avec verrous)
```

#### Option 3 : WebSocket Bidirectionnel (Temps réel)

Communication en temps réel entre bot et backend via WebSocket.

**Avantages** :
- Communication bidirectionnelle
- Temps réel (notifications, logs en direct)
- Plus efficace pour les mises à jour fréquentes

**Inconvénients** :
- Plus complexe à implémenter
- Gestion de la reconnexion nécessaire
- Overhead réseau si peu utilisé

**Flux** :
```
Bot Discord ←→ WebSocket ←→ Backend API → SQLite
```

### Recommandation : Option 1 (HTTP) avec Token d'Authentification

Le bot utilise un token secret (partagé dans `.env`) pour s'authentifier auprès de l'API :

```
Bot → POST /api/bot/status
Headers: { Authorization: "Bearer <BOT_SECRET_TOKEN>" }
Body: { status: "online", guilds: 5, users: 100 }
```

### Endpoints API pour le Bot

- `POST /api/bot/status` - Mettre à jour le statut du bot
- `POST /api/bot/logs` - Enregistrer un log
- `GET /api/bot/config/:guildId` - Récupérer la config d'un serveur
- `PUT /api/bot/config/:guildId` - Mettre à jour la config
- `POST /api/bot/stats` - Enregistrer des statistiques

### Gestion des Données Partagées

**Approche recommandée** :
- Le backend est la **source de vérité** pour les données
- Le bot utilise l'API pour lire/écrire
- Cache local optionnel dans le bot pour réduire les appels API

**Exemple de flux de configuration** :
```
1. Panel web → PUT /api/config → Backend → SQLite
2. Backend → Événement/Notification → Bot (si WebSocket)
   OU
   Bot → GET /api/config (polling périodique)
```

---

## 5. Sécurité

### Authentification Utilisateur

1. **Discord OAuth2** :
   - Redirection vers Discord
   - Callback avec code
   - Échange code → access token
   - Récupération des infos utilisateur + guilds

2. **Vérification Admin** :
   - Vérifier que l'utilisateur est admin du serveur (GUILD_ID)
   - Stocker cette info dans le JWT

3. **JWT** :
   - Token signé avec secret
   - Expiration (ex: 24h)
   - Refresh token optionnel

### Authentification Bot

- Token secret partagé (BOT_SECRET_TOKEN)
- Vérifié dans le middleware backend
- Permet au bot d'accéder aux endpoints `/api/bot/*`

### Routes Protégées

- Frontend : Redirection si non authentifié
- Backend : Middleware JWT sur toutes les routes `/api/*` (sauf `/api/auth/*`)
- Vérification admin pour les routes de configuration

---

## 6. Compatibilité Pterodactyl

### Structure des Fichiers

- Le bot tourne dans un conteneur Pterodactyl
- Le panel peut tourner dans le même conteneur ou un conteneur séparé
- Un seul port exposé (3006) via Nginx

### Démarrage

Script de démarrage qui lance :
1. Backend (Fastify) sur port 3001
2. Frontend (Next.js) sur port 3000
3. Nginx sur port 3006
4. Bot Discord (optionnel, peut être séparé)

### Variables d'Environnement

Variables nécessaires dans Pterodactyl :
- `DISCORD_BOT_TOKEN` - Token du bot
- `DISCORD_CLIENT_ID` - Client ID OAuth2
- `DISCORD_CLIENT_SECRET` - Client Secret OAuth2
- `DISCORD_GUILD_ID` - ID du serveur Discord
- `JWT_SECRET` - Secret pour signer les JWT
- `BOT_SECRET_TOKEN` - Token pour authentifier le bot auprès de l'API
- `DATABASE_PATH` - Chemin vers SQLite
- `PORT` - Port du backend (3001)
- `FRONTEND_PORT` - Port du frontend (3000)
- `NGINX_PORT` - Port exposé (3006)

---

## Résumé

- **Architecture** : Frontend (Next.js) + Backend (Fastify) + Bot (discord.js) + SQLite
- **Port unique** : Nginx reverse proxy route `/api/*` vers backend, `/*` vers frontend
- **Communication bot-API** : HTTP avec token secret (recommandé)
- **Sécurité** : Discord OAuth2 + JWT pour utilisateurs, token secret pour bot
- **Structure** : Séparation claire frontend/backend/bot avec dossiers dédiés

