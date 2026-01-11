# Structure Détaillée du Projet

## Vue d'Ensemble

```
bot-discord-panel/
├── frontend/          # Application Next.js (React)
├── backend/           # API Fastify (Node.js)
├── bot/               # Bot Discord (discord.js)
├── nginx/             # Configuration Nginx
├── scripts/           # Scripts utilitaires
└── shared/            # Code partagé (types)
```

---

## Détail Frontend (Next.js)

### Structure App Router

```
frontend/
├── app/
│   ├── (auth)/                    # Groupe de routes d'authentification
│   │   ├── login/
│   │   │   └── page.tsx           # Page de connexion Discord
│   │   └── callback/
│   │       └── page.tsx           # Callback OAuth2
│   │
│   ├── (dashboard)/               # Groupe de routes protégées
│   │   ├── layout.tsx             # Layout avec Sidebar + Header
│   │   ├── page.tsx               # Dashboard principal (/)
│   │   ├── modules/
│   │   │   ├── page.tsx           # Liste des modules
│   │   │   └── [id]/
│   │   │       └── page.tsx       # Détails d'un module
│   │   ├── config/
│   │   │   ├── page.tsx           # Configuration générale
│   │   │   ├── channels/
│   │   │   │   └── page.tsx       # Configuration des salons
│   │   │   └── roles/
│   │   │       └── page.tsx       # Configuration des rôles
│   │   ├── logs/
│   │   │   ├── page.tsx           # Liste des logs
│   │   │   └── [id]/
│   │   │       └── page.tsx       # Détail d'un log
│   │   └── stats/
│   │       └── page.tsx           # Statistiques
│   │
│   ├── layout.tsx                 # Layout racine (providers, metadata)
│   ├── page.tsx                   # Page d'accueil (redirige vers login/dashboard)
│   ├── globals.css                # Styles globaux Tailwind
│   └── not-found.tsx              # Page 404
│
├── components/
│   ├── ui/                        # Composants shadcn/ui
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── table.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   └── ...
│   │
│   ├── layout/
│   │   ├── sidebar.tsx            # Sidebar de navigation
│   │   ├── header.tsx             # Header avec infos utilisateur
│   │   ├── nav-item.tsx           # Item de navigation
│   │   └── layout-wrapper.tsx     # Wrapper pour layout
│   │
│   ├── dashboard/
│   │   ├── status-card.tsx        # Carte de statut du bot
│   │   ├── stats-grid.tsx         # Grille de statistiques
│   │   ├── recent-logs.tsx        # Logs récents
│   │   └── modules-overview.tsx   # Vue d'ensemble des modules
│   │
│   ├── modules/
│   │   ├── module-card.tsx        # Carte d'un module
│   │   ├── module-list.tsx        # Liste des modules
│   │   ├── module-toggle.tsx      # Switch on/off module
│   │   └── module-config.tsx      # Configuration d'un module
│   │
│   ├── config/
│   │   ├── channel-selector.tsx   # Sélecteur de salon
│   │   ├── role-selector.tsx      # Sélecteur de rôle
│   │   ├── config-form.tsx        # Formulaire de config
│   │   └── config-save-button.tsx # Bouton de sauvegarde
│   │
│   ├── logs/
│   │   ├── log-table.tsx          # Tableau des logs
│   │   ├── log-filters.tsx        # Filtres de logs
│   │   ├── log-detail.tsx         # Détail d'un log
│   │   └── log-export.tsx         # Export des logs
│   │
│   ├── stats/
│   │   ├── stats-chart.tsx        # Graphique de statistiques
│   │   ├── stats-card.tsx         # Carte de statistique
│   │   └── stats-period-selector.tsx # Sélecteur de période
│   │
│   └── auth/
│       ├── login-button.tsx       # Bouton de connexion Discord
│       └── user-menu.tsx          # Menu utilisateur
│
├── lib/
│   ├── api.ts                     # Client API (fetch/axios wrapper)
│   ├── auth.ts                    # Gestion auth (JWT, Discord OAuth)
│   ├── utils.ts                   # Utilitaires (cn, formatDate, etc.)
│   └── constants.ts               # Constantes
│
├── types/
│   ├── api.ts                     # Types API
│   ├── auth.ts                    # Types auth
│   ├── config.ts                  # Types config
│   ├── module.ts                  # Types modules
│   └── log.ts                     # Types logs
│
├── public/
│   ├── icons/                     # Icônes
│   └── images/                    # Images
│
├── styles/
│   └── globals.css                # Styles globaux Tailwind
│
├── package.json
├── next.config.js
├── tailwind.config.js
├── tsconfig.json
└── .env.local                     # Variables d'environnement frontend
```

---

## Détail Backend (Fastify)

### Structure Source

```
backend/
├── src/
│   ├── routes/
│   │   ├── index.ts               # Enregistrement de toutes les routes
│   │   ├── auth.ts                # /api/auth/*
│   │   │   ├── GET /login         # Redirection Discord OAuth2
│   │   │   ├── GET /callback      # Callback OAuth2
│   │   │   ├── POST /refresh      # Refresh JWT
│   │   │   └── POST /logout       # Déconnexion
│   │   │
│   │   ├── dashboard.ts           # /api/dashboard/*
│   │   │   ├── GET /status        # Statut du bot
│   │   │   ├── GET /stats         # Statistiques générales
│   │   │   └── GET /overview      # Vue d'ensemble
│   │   │
│   │   ├── modules.ts             # /api/modules/*
│   │   │   ├── GET /              # Liste des modules
│   │   │   ├── GET /:id           # Détails d'un module
│   │   │   ├── PUT /:id/enable    # Activer un module
│   │   │   ├── PUT /:id/disable   # Désactiver un module
│   │   │   └── PUT /:id/config    # Configurer un module
│   │   │
│   │   ├── config.ts              # /api/config/*
│   │   │   ├── GET /guild         # Config du serveur
│   │   │   ├── PUT /guild         # Mettre à jour config serveur
│   │   │   ├── GET /channels      # Liste des salons
│   │   │   ├── PUT /channels      # Configurer salons
│   │   │   ├── GET /roles         # Liste des rôles
│   │   │   └── PUT /roles         # Configurer rôles
│   │   │
│   │   ├── logs.ts                # /api/logs/*
│   │   │   ├── GET /              # Liste des logs (paginée)
│   │   │   ├── GET /:id           # Détail d'un log
│   │   │   ├── GET /export        # Export des logs
│   │   │   └── DELETE /:id        # Supprimer un log
│   │   │
│   │   ├── stats.ts               # /api/stats/*
│   │   │   ├── GET /              # Statistiques générales
│   │   │   ├── GET /commands      # Stats des commandes
│   │   │   ├── GET /users         # Stats des utilisateurs
│   │   │   └── GET /modules       # Stats des modules
│   │   │
│   │   └── bot.ts                 # /api/bot/* (authentifié par token)
│   │       ├── POST /status       # Mettre à jour statut bot
│   │       ├── POST /logs         # Enregistrer un log
│   │       ├── GET /config/:guildId  # Récupérer config
│   │       ├── PUT /config/:guildId  # Mettre à jour config
│   │       └── POST /stats        # Enregistrer statistiques
│   │
│   ├── middleware/
│   │   ├── auth.ts                # Middleware JWT
│   │   ├── admin.ts               # Middleware vérification admin
│   │   ├── bot-auth.ts            # Middleware authentification bot
│   │   └── error-handler.ts       # Gestionnaire d'erreurs global
│   │
│   ├── services/
│   │   ├── discord.ts             # Service Discord OAuth2
│   │   ├── database.ts            # Service base de données SQLite
│   │   ├── bot.ts                 # Service communication avec bot
│   │   ├── jwt.ts                 # Service JWT (génération, vérification)
│   │   └── logger.ts              # Service de logging
│   │
│   ├── models/
│   │   ├── user.ts                # Modèle User
│   │   ├── guild.ts               # Modèle Guild
│   │   ├── config.ts              # Modèle Config
│   │   ├── module.ts              # Modèle Module
│   │   ├── log.ts                 # Modèle Log
│   │   └── stat.ts                # Modèle Stat
│   │
│   ├── utils/
│   │   ├── errors.ts              # Classes d'erreurs personnalisées
│   │   ├── validators.ts          # Validateurs de données
│   │   └── constants.ts           # Constantes backend
│   │
│   └── server.ts                  # Point d'entrée Fastify
│
├── database/
│   ├── schema.sql                 # Schéma SQLite
│   ├── migrations/                # Migrations (optionnel)
│   │   └── 001_initial.sql
│   └── seeds/                     # Données de test (optionnel)
│
├── package.json
├── tsconfig.json
└── .env                           # Variables d'environnement backend
```

### Schéma SQLite (Conceptuel)

```sql
-- Table des utilisateurs
users (id, discord_id, username, avatar, is_admin, created_at, updated_at)

-- Table des guilds (serveurs Discord)
guilds (id, discord_id, name, icon, bot_joined_at, created_at, updated_at)

-- Table de configuration
config (id, guild_id, key, value, type, created_at, updated_at)

-- Table des modules
modules (id, name, description, enabled, config, created_at, updated_at)

-- Table des logs
logs (id, guild_id, user_id, type, action, details, created_at)

-- Table des statistiques
stats (id, guild_id, module_id, metric, value, date, created_at)
```

---

## Détail Bot (discord.js)

### Structure Source

```
bot/
├── src/
│   ├── commands/                  # Commandes slash (existantes)
│   │   ├── effectif.ts
│   │   ├── pseudo.ts
│   │   ├── inactif.ts
│   │   ├── ronde.ts
│   │   └── ...
│   │
│   ├── events/                    # Événements Discord (existants)
│   │   ├── ready.ts
│   │   ├── interactionCreate.ts
│   │   ├── messageCreate.ts
│   │   └── ...
│   │
│   ├── modules/                   # Modules du bot
│   │   ├── effectif/
│   │   ├── ras/
│   │   ├── recrutement/
│   │   └── ...
│   │
│   ├── services/
│   │   ├── api-client.ts          # Client API backend
│   │   │   ├── updateStatus()
│   │   │   ├── sendLog()
│   │   │   ├── getConfig()
│   │   │   ├── updateConfig()
│   │   │   └── sendStats()
│   │   │
│   │   ├── database.ts            # Accès DB (via API ou direct)
│   │   └── logger.ts              # Logging vers API
│   │
│   ├── utils/                     # Utilitaires bot
│   │   ├── permissions.ts
│   │   └── formatters.ts
│   │
│   └── index.ts                   # Point d'entrée (modifié pour intégrer API)
│
├── package.json
├── tsconfig.json
└── .env                           # Variables d'environnement bot
```

---

## Configuration Nginx

```
nginx/
└── nginx.conf                     # Configuration reverse proxy
```

### Configuration Conceptuelle

```
- Écoute sur port 3006
- Route /api/* vers backend (localhost:3001)
- Route /* vers frontend (localhost:3000)
- Headers pour CORS si nécessaire
- Compression gzip
- Cache statique pour assets
```

---

## Scripts Utilitaires

```
scripts/
├── setup.sh                       # Installation complète
├── start.sh                       # Démarrage (backend + frontend + nginx)
├── stop.sh                        # Arrêt
├── migrate.sh                     # Migrations base de données
└── dev.sh                         # Mode développement
```

---

## Fichiers Racine

```
bot-discord-panel/
├── .env.example                   # Exemple de variables d'environnement
├── .gitignore
├── README.md                      # Documentation utilisateur
├── ARCHITECTURE.md                # Architecture (ce fichier)
├── STRUCTURE.md                   # Structure détaillée
└── docker-compose.yml             # Docker (optionnel)
```

---

## Variables d'Environnement

### .env (Racine ou par composant)

```env
# Discord
DISCORD_BOT_TOKEN=...
DISCORD_CLIENT_ID=...
DISCORD_CLIENT_SECRET=...
DISCORD_GUILD_ID=...

# JWT
JWT_SECRET=...
JWT_EXPIRES_IN=24h

# Bot API
BOT_SECRET_TOKEN=...

# Database
DATABASE_PATH=./database.db

# Backend
BACKEND_PORT=3001
BACKEND_HOST=localhost

# Frontend
FRONTEND_PORT=3000
FRONTEND_HOST=localhost

# Nginx
NGINX_PORT=3006

# API
API_URL=http://localhost:3001
NEXT_PUBLIC_API_URL=http://localhost:3006/api
```

---

## Notes Importantes

1. **SQLite Partagé** : Le fichier `database.db` doit être accessible par le backend et le bot. Préférer l'accès via API pour éviter les conflits.

2. **Ports Internes** : Les ports 3000 (frontend) et 3001 (backend) sont internes. Seul le port 3006 (Nginx) est exposé.

3. **TypeScript** : Tous les projets utilisent TypeScript pour la cohérence et la sécurité des types.

4. **Séparation des Concerns** : Chaque composant (frontend, backend, bot) est indépendant et peut être développé/testé séparément.

5. **Shared Types** : Le dossier `shared/types` permet de partager les types TypeScript entre frontend et backend (via symlink ou package).

