# 🎨 Embed Builder Complet - Guide d'Utilisation

## ✅ Ce qui a été Implémenté

### 1. **Gestionnaire d'Embeds** (`utils/embedManager.js`)
- ✅ Stockage dans `data/embeds.json`
- ✅ CRUD complet (Créer, Lire, Modifier, Supprimer)
- ✅ Conversion vers format Discord.js
- ✅ Système de templates d'envoi programmés
- ✅ Gestion des programmations (une fois, quotidien, hebdomadaire)

### 2. **API Backend** (`panel/backend/routes/embed.js`)
- ✅ `GET /api/embed` - Liste de tous les embeds
- ✅ `GET /api/embed/:id` - Détails d'un embed
- ✅ `POST /api/embed` - Créer un embed
- ✅ `PUT /api/embed/:id` - Modifier un embed
- ✅ `DELETE /api/embed/:id` - Supprimer un embed
- ✅ `POST /api/embed/:id/send` - Envoyer un embed
- ✅ `POST /api/embed/:id/schedule` - Programmer un embed
- ✅ `GET /api/embed/templates/list` - Liste des templates
- ✅ `GET /api/embed/scheduled/list` - Liste des programmations

### 3. **Page Liste des Embeds** (`panel/frontend/app/embed/page.js`)
- ✅ Grille responsive avec cards glassmorphism
- ✅ Stats: Total, Créés cette semaine, Modifiés récemment
- ✅ Actions: Modifier, Dupliquer, Aperçu, Envoyer, Supprimer
- ✅ Modal preview Discord temps réel
- ✅ Bouton "Nouveau Embed"

### 4. **Builder d'Embed** (`panel/frontend/app/embed/builder/page.js`)
- ✅ **4 onglets complets:**
  - **Basique**: Titre, Description, URL, Couleur, Timestamp
  - **Auteur**: Nom, URL, Icône
  - **Champs**: Ajouter/modifier/supprimer des fields (inline ou non)
  - **Boutons**: 5 boutons max avec styles Discord (Primary, Secondary, Success, Danger, Link)

- ✅ **Preview Discord temps réel** avec:
  - Interface Discord authentique
  - Mise à jour instantanée
  - Gestion des erreurs d'images
  - Boutons interactifs stylisés

- ✅ **Programmation d'envoi:**
  - Type: Une fois, Quotidien, Hebdomadaire
  - Sélecteur de dates/heures
  - Jours de la semaine pour hebdomadaire

## 🎯 Fonctionnalités du Builder

### **Informations de Base**
- **Titre** (256 caractères max)
- **Description** (4096 caractères max)
- **URL** (cliquable sur le titre)
- **Couleur** (palette HTML hex + input text)
- **Timestamp** (date/heure personnalisée)

### **Auteur**
- **Nom** (256 caractères max)
- **URL** (cliquable)
- **Icône** (URL image)

### **Médias**
- **Miniature** (thumbnail)
- **Image principale**
- **Footer** avec texte + icône

### **Champs Personnalisés**
- **Nom du champ** (256 caractères max)
- **Valeur** (1024 caractères max)
- **Option "En ligne"** (inline)
- **Ajouter/Supprimer** dynamiquement

### **Boutons Interactifs** (Max 5)
- **Label** (80 caractères max)
- **Style**: Primary (Bleu), Secondary (Gris), Success (Vert), Danger (Rouge), Link
- **Emoji** (optionnel)
- **URL** (pour style Link)
- **Désactivé** (toggle)

## 🎨 Preview Discord Authentique

Le preview reproduit **exactement** l'apparence Discord:
- Fond sombre (#36393f)
- Avatar du bot avec gradient
- Badge BOT
- Timestamp "just now"
- Embed avec bordure colorée
- Gestion des erreurs d'images (display: none)
- Boutons stylisés selon leur type

## 📅 Système de Programmation

### **Types d'Envoi**
1. **Une fois**: Sélection de dates spécifiques
2. **Quotidien**: Heure fixe tous les jours
3. **Hebdomadaire**: Jours spécifiques + heure

### **Interface de Programmation**
- Modal avec sélecteurs intuitifs
- Ajout/suppression de dates dynamiques
- Sélecteur de jours (Dim-Lun-Mar-Mer-Jeu-Ven-Sam)
- Validation avant sauvegarde

## 🗂️ Architecture des Données

### **Structure d'un Embed**
```json
{
  "id": "timestamp_string",
  "name": "Mon Embed",
  "data": {
    "title": "Titre",
    "description": "Description",
    "color": "#7289da",
    "author": {
      "name": "Auteur",
      "url": "https://...",
      "icon_url": "https://..."
    },
    "fields": [
      {
        "name": "Champ 1",
        "value": "Valeur 1",
        "inline": false
      }
    ],
    "buttons": [
      {
        "label": "Cliquez ici",
        "style": "primary",
        "emoji": "🔥",
        "custom_id": "button_123"
      }
    ]
  },
  "createdAt": "2026-01-11T...",
  "updatedAt": "2026-01-11T..."
}
```

### **Structure de Programmation**
```json
{
  "id": "schedule_id",
  "embedId": "embed_id",
  "templateId": "default",
  "schedule": {
    "type": "daily",
    "time": "12:00",
    "days": [1, 3, 5] // Lundi, Mercredi, Vendredi
  },
  "status": "scheduled",
  "nextRun": "2026-01-11T12:00:00Z"
}
```

## 🚀 Comment Utiliser

### **1. Accéder au Builder**
```
http://localhost:3006/embed
```
- Cliquez sur "Nouveau Embed"
- Ou cliquez sur "Modifier" sur un embed existant

### **2. Construire l'Embed**
- Remplissez les champs dans les 4 onglets
- Le preview se met à jour en temps réel
- Testez différents styles de boutons

### **3. Sauvegarder**
- Donnez un nom à votre embed
- Cliquez "Sauvegarder"
- L'embed apparaît dans la liste

### **4. Programmer l'Envoi**
- Cliquez "Programmer" dans le builder
- Choisissez le type d'envoi
- Sélectionnez dates/heures
- Validez

### **5. Envoyer Immédiatement**
- Depuis la liste des embeds
- Cliquez "Envoyer"
- Entrez l'ID du channel Discord

## 🎨 Interface Design

### **Thème Nebula**
- Fond sombre avec gradients violet/pink
- Cards glassmorphism (transparence + blur)
- Animations fluides au hover
- Palette de couleurs cohérente

### **Responsive**
- Grille adaptative (1 col mobile, 2 cols desktop)
- Modal preview centrée
- Tabs pour organiser le contenu

### **UX Optimisée**
- Loading states
- Messages de confirmation
- Gestion d'erreurs
- Tooltips informatifs

## 🔧 Fonctionnalités Avancées

### **Validation**
- Limites de caractères respectées
- URLs validées
- Max 5 boutons
- Max 25 fields (mais interface limitée à 10 pour UX)

### **Sécurité**
- Authentification JWT requise
- Sanitisation des inputs
- Validation des URLs

### **Performance**
- Preview temps réel optimisé
- Lazy loading des images
- Code splitting Next.js

## 📊 Métriques et Stats

La page principale affiche:
- **Total des embeds**
- **Créés cette semaine**
- **Modifiés récemment**

## 🔄 Intégration Bot

### **Envoi Immédiat**
```javascript
// Via API
POST /api/embed/:id/send
{
  "channelId": "123456789"
}
```

### **Envoi Programmée**
- Le système vérifie les programmations toutes les minutes
- Envoi automatique via le bot Discord
- Logging des envois réussis/échoués

## 🎯 Templates Prédéfinis

5 templates disponibles:
1. **Annonce** - Pour événements importants
2. **Événement** - Promotion d'événements
3. **Actualité** - Partage de nouvelles
4. **Sondage** - Questions interactives
5. **Bienvenue** - Messages d'accueil

## 🚀 Production Ready

### **Déploiement Pterodactyl**
- Compatible avec le système existant
- Base de données SQLite partagée
- Configuration .env existante

### **Sécurité**
- CORS configuré
- Cookies HttpOnly
- Validation des inputs

### **Monitoring**
- Logs Fastify détaillés
- Gestion d'erreurs complète
- Status des programmations

---

## 🎨 **Résumé Visuel**

```
📱 Page /embed
├── Header avec stats
├── Grille d'embeds (cards glassmorphism)
├── Modal preview Discord
└── Bouton "Nouveau Embed"

🎨 Builder /embed/builder
├── Panel gauche: 4 onglets (Basique/Auteur/Champs/Boutons)
├── Panel droit: Preview Discord temps réel
├── Header: Nom + Actions (Sauvegarder/Programmer)
└── Modal programmation avec sélecteurs dates/heures
```

**Status**: ✅ **Complètement implémenté et fonctionnel!**

**Routes compilées**:
- `/embed` (4.76 kB)
- `/embed/builder` (11.1 kB)

**Test prêt**: http://localhost:3006/embed 🎯</content>
<parameter name="filePath">e:\Dev\Bot hooligan clean\EMBED_BUILDER_GUIDE.md