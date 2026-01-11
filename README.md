# Bot Discord Hooligan Security - Combiné

Bot Discord combinant les fonctionnalités de 3 bots précédents :
- **Effectif** : Gestion des effectifs et pseudos
- **RAS** : Système de rondes et gestion d'inactivité
- **Recrutement** : Système complet de recrutement avec tickets

## Installation

1. Installer les dépendances :
```bash
npm install
```

2. Créer un fichier `.env` à la racine avec :
```env
TOKEN=votre_token_bot
CLIENT_ID=votre_client_id
GUILD_ID=votre_guild_id
```

⚠️ **Important** : Le bot fonctionne en mode **GUILD uniquement**. Le `GUILD_ID` est obligatoire.

## Scripts

- `npm start` - Lancer le bot
- `npm run deploy` - Déployer les commandes sur le serveur
- `npm run check` - Vérifier les commandes déployées
- `npm run clean` - Supprimer toutes les commandes du serveur

## Structure

```
.
├── commands/          # Toutes les commandes slash
├── buttons/           # Boutons interactifs (RAS)
├── events/            # Événements Discord
├── utils/             # Utilitaires et handlers
├── data/              # Fichiers de données JSON
├── scripts/           # Scripts de déploiement
└── index.js           # Point d'entrée principal
```

## Commandes disponibles

### Effectif
- `/effectif setup` - Configurer les rôles à afficher
- `/effectif show` - Afficher les effectifs
- `/effectif prefix` - Configurer les préfixes emoji
- `/effectif prefix_list` - Lister les préfixes

### Pseudos
- `/pseudo set` - Définir son pseudo
- `/pseudo annonce` - Annoncer les membres sans pseudo
- `/pseudo list_all` - Lister tous les pseudos
- `/pseudo list_by_role` - Lister par rôle
- `/pseudo list_by_user` - Vérifier un utilisateur

### RAS
- `/setup` - Configurer le système RAS
- `/ronde` - Démarrer une ronde
- `/rcount` - Compter les RAS d'un membre
- `/topras` - Top des membres
- `/resetras` - Réinitialiser un score
- `/inactif` - Gérer l'inactivité

### Recrutement
- `/recrutement` - Publier le message de recrutement
- `/rsetup` - Configurer le système de recrutement
- `/rview` - Voir un ticket par pseudo
- `/rstats` - Statistiques de recrutement

## Fichiers de données

- `data/data.json` - Données effectif/pseudos (par guild)
- `data/guilds.json` - Configuration RAS (par guild)
- `data/config.json` - Configuration recrutement (par guild)
- `data/tickets.json` - Tickets de recrutement actifs

## Notes

- Le bot doit avoir les permissions nécessaires (Gérer les salons, les rôles, etc.)
- Toutes les commandes sont déployées en mode GUILD (disponibles immédiatement)
- Les données sont sauvegardées automatiquement en JSON

