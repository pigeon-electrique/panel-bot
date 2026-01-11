# Panel Web Bot Discord

Ce projet contient le panel web professionnel pour le bot Discord tout-en-un "Bot Hooligan".

## Architecture

### Frontend
- **Framework** : Next.js (App Router)
- **Styling** : Tailwind CSS + shadcn/ui
- **Auth** : Discord OAuth2 pour connexion, vérification admin serveur

### Backend
- **Framework** : Node.js avec Fastify
- **Auth** : JWT pour protection API
- **Base de données** : SQLite

### Sécurité
- Connexion exclusive via Discord OAuth2
- Vérification des permissions admin du serveur Discord
- API protégée par JWT
- Aucune route sensible exposée publiquement

### Déploiement
- Bot et panel sur le même serveur Pterodactyl
- Un seul port exposé : le backend Fastify sert l'API et le frontend buildé

## Structure du Projet

```
panel/
├── frontend/          # Application Next.js
│   ├── app/           # Pages et layouts (App Router)
│   ├── components/    # Composants réutilisables
│   ├── lib/           # Utilitaires et configurations
│   ├── styles/        # Styles globaux et Tailwind
│   └── public/        # Assets statiques
├── backend/           # Serveur Fastify
│   ├── routes/        # Définition des routes API
│   ├── controllers/   # Logique métier des routes
│   ├── services/      # Services métier (auth, DB, etc.)
│   ├── models/        # Modèles de données
│   └── plugins/       # Plugins Fastify (auth, etc.)
├── database/          # Base de données SQLite
│   ├── migrations/    # Scripts de migration DB
│   └── models/        # Schémas de modèles DB
├── logs/              # Logs d'audit et erreurs
├── cache/             # Cache des statistiques
├── bot-modules/       # Modules liés au bot Discord
├── .env.example       # Exemple de variables d'environnement
└── README.md          # Ce fichier
```

## Installation et Configuration

1. Cloner le repo et naviguer dans `panel/`
2. Copier `.env.example` vers `.env.local` et configurer les variables
3. Installer les dépendances frontend : `cd frontend && npm install`
4. Installer les dépendances backend : `cd ../backend && npm install`
5. Initialiser la base de données : exécuter les migrations
6. Lancer le backend : `cd backend && npm start`
7. Lancer le frontend en dev : `cd frontend && npm run dev` (ou build pour prod)

## Variables d'Environnement

Voir `.env.example` pour la liste complète.

## Développement

- Frontend : Utiliser shadcn/ui pour les composants UI
- Backend : Structurer les routes avec contrôleurs et services
- DB : Utiliser des migrations pour les changements de schéma

## Notes

Ce socle technique est préparé pour le développement du code métier. Le panel sera accessible uniquement aux admins des serveurs Discord configurés.