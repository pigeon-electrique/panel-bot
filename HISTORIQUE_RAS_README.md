# Module Historique RAS

## Vue d'ensemble

Le module Historique RAS permet de suivre et gérer l'activité des rondes RAS (Rien À Signaler) effectuées par les membres du serveur Discord. Il inclut un système de cooldown sécurisé, des statistiques détaillées et une interface de gestion complète.

## Fonctionnalités

### Boutons RAS
- **RAS** : Ronde normale (Rien à signaler)
- **Nord/Sud/Est/Ouest** : Alertes d'attaque sur les faces
- **Tunnel** : Alerte d'attaque dans le tunnel

### Système de Cooldown
- **10 minutes** entre chaque RAS pour éviter les abus
- Gestion centralisée via l'API backend
- Messages d'erreur informatifs en cas de cooldown actif

### Interface Web
- **Statistiques générales** : Total RAS, membres actifs, moyenne par jour
- **Graphiques interactifs** : Évolution sur 24h, semaine, mois ou période personnalisée
- **Top membres** : Classement des membres les plus actifs
- **Gestion des membres** : Reset des compteurs, recherche par nom/ID

## Installation

### Backend
1. Les routes RAS sont automatiquement chargées dans `backend/server.js`
2. Assurez-vous que les variables d'environnement sont configurées :
   ```env
   BACKEND_URL=http://localhost:3001
   ```

### Frontend
1. Les composants sont dans `panel/frontend/components/historique/`
2. La page est accessible via `/historique`

### Bot Discord
1. Les boutons utilisent l'API backend pour la gestion des cooldowns
2. Configuration du salon de logs via `/setup`

## Utilisation

### Pour les Membres
1. Utiliser les boutons RAS dans Discord
2. Respecter le cooldown de 10 minutes
3. Consulter ses statistiques dans le panel web

### Pour les Administrateurs
1. Accéder à la page Historique dans le panel
2. Sélectionner la période d'analyse
3. Consulter les graphiques et statistiques
4. Gérer les compteurs des membres si nécessaire

## API Routes

### GET `/api/ras/history`
Récupère l'historique RAS avec statistiques et graphiques.

**Paramètres :**
- `period` : '24h', 'week', 'month', ou 'custom'
- `start` : Date de début (pour période personnalisée)
- `end` : Date de fin (pour période personnalisée)

**Réponse :**
```json
{
  "stats": {
    "totalRas": 150,
    "activeMembers": 25,
    "averagePerDay": 5.0
  },
  "chartData": [...],
  "topMembers": [...],
  "allMembers": [...]
}
```

### POST `/api/ras/perform`
Enregistre un RAS avec vérification du cooldown.

**Corps :**
```json
{
  "userId": "123456789",
  "type": "ras|nord|sud|est|ouest|tunnel"
}
```

### POST `/api/ras/reset`
Reset le compteur RAS d'un membre (admin seulement).

**Corps :**
```json
{
  "memberId": "123456789"
}
```

## Sécurité

- **Cooldown** : 10 minutes minimum entre chaque RAS
- **Authentification** : Vérification JWT pour toutes les routes
- **Autorisation** : Uniquement les admins peuvent reset les compteurs
- **Validation** : Toutes les entrées sont validées côté backend

## Données Stockées

Les données RAS sont stockées dans `data/guilds.json` :
```json
{
  "guildId": {
    "RasData": {
      "userId": 15,
      "userId2": 8
    }
  }
}
```

## Développement

### Ajouter un Nouveau Type de RAS
1. Créer le bouton dans `buttons/`
2. Ajouter le type dans la route `/api/ras/perform`
3. Mettre à jour l'interface frontend si nécessaire

### Personnaliser les Cooldowns
Modifier la constante `cooldownTime` dans `routes/ras.js` :
```javascript
const cooldownTime = 10 * 60 * 1000 // 10 minutes
```

## Dépannage

### Erreur "Cooldown actif"
- Attendre 10 minutes entre chaque RAS
- Vérifier que l'API backend est accessible

### Statistiques vides
- Vérifier que des RAS ont été effectués
- Contrôler la période sélectionnée
- Vérifier les permissions d'accès aux données

### Boutons ne fonctionnent pas
- Vérifier la configuration du salon de logs
- Contrôler que l'API backend répond
- Vérifier les logs du bot Discord