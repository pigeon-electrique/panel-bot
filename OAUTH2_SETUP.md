# 🔐 Configuration OAuth2 Discord - Guide Complet

## 📋 Résumé de la Configuration

Voici comment les routes sont structurées:

```
Frontend (Next.js)       Backend (Fastify)        Discord OAuth
─────────────────        ─────────────────        ─────────────
GET /login/          →  GET /api/auth/login    →  Discord OAuth URL
                                                    ↓
Redirect from Discord                    GET /api/auth/callback  ← Code + State
                                                    ↓
                        Verify + Generate JWT
                        Set Cookie (token)
                                                    ↓
GET /dashboard       ←  Redirect /dashboard
```

---

## 🔧 Configuration Discord Developer Portal

### Pas 1: Ouvrir Application Settings
1. Va sur https://discord.com/developers/applications
2. Clique sur ton application "Hooligan Security"
3. Sélectionne l'onglet **OAuth2**

### Pas 2: Configurer le Redirect URI

**IMPORTANT:** Tu dois mettre EXACTEMENT ceci:

```
http://localhost:3006/api/auth/callback
```

**Pourquoi ce chemin?**
- Fastify route `/api/auth/callback` (préfixé par `/api/auth`)
- Le domaine est `localhost:3006` (où tourne Fastify)

**Étapes:**
1. Clique sur "Add Redirect"
2. Entre: `http://localhost:3006/api/auth/callback`
3. Sauvegarde

### Pas 3: Vérifier les Scopes

Dans la section "OAuth2" → "Scopes", assure-toi que ces scopes sont autorisés:
- ✅ `identify` (pour récupérer l'ID et le username)
- ✅ `guilds` (pour vérifier que l'utilisateur est admin du serveur)

---

## 📝 Configuration du Fichier `.env`

Vérifie que ton `.env` à la racine contient:

```env
# Discord OAuth2
DISCORD_CLIENT_ID=1459711921988177980
DISCORD_CLIENT_SECRET=XqSrFEetyx6_OkO90Mna_ePnQIBeUy9W
DISCORD_REDIRECT_URI=http://localhost:3006/api/auth/callback

# JWT
JWT_SECRET=457627c150244811f334cc8b3345a6a8118ca3190aa16eb6bc89568a6ba41ac5
JWT_EXPIRES_IN=1h

# Node Environment
NODE_ENV=production
```

**Important:** 
- Pour **local**: `http://localhost:3006/api/auth/callback`
- Pour **Pterodactyl**: `https://ton-domaine.com/api/auth/callback`
- Le `NODE_ENV=production` active `secure` cookies en HTTPS

---

## 🧪 Test Local - Guide Pas à Pas

### Étape 1: Lancer le système
```bash
cd "e:\Dev\Bot hooligan clean"
npm start
```

Attends que tu vois:
```
✅ Bot connecté en tant que Hooligan Security#7993
{"level":30,"time":...,"msg":"Server listening at http://0.0.0.0:3006"}
```

### Étape 2: Tester la page de login
1. Ouvre: `http://localhost:3006/login`
2. Tu dois voir la page avec:
   - ✅ Titre "Panel Bot Discord" en dégradé violet/bleu
   - ✅ Bouton "Se connecter avec Discord"
   - ✅ Décorations avec blur violet/pink
3. Clique sur le bouton "Se connecter avec Discord"

### Étape 3: Redirection Discord OAuth
- Discord t'affiche un écran de consentement
- Clique "Autoriser"

**Si tu vois "redirect_uri OAuth2 non valide":**
- ❌ Mauvais URI dans Discord Developer Portal
- ❌ Le URI ne correspond pas au `.env`
- ✅ Solution: Vérifie que Discord a exactement `http://localhost:3006/api/auth/callback`

### Étape 4: Vérifier le Callback
Si tout fonctionne:
1. Tu es redirigé vers `/dashboard`
2. La navbar affiche:
   - ✅ Ta photo de profil Discord
   - ✅ Ton username
   - ✅ Icone logout en rouge

### Étape 5: Vérifier les Cookies
Ouvre les DevTools (F12):
1. Onglet **Application** / **Storage**
2. **Cookies** → `http://localhost:3006`
3. Tu dois voir un cookie `token` avec:
   - ✅ `HttpOnly: true` (sécurité)
   - ✅ `Secure: false` (en local, c'est normal)
   - ✅ `SameSite: Lax` (pour Discord redirects)
   - ✅ `Path: /`

### Étape 6: Tester le Logout
1. Clique sur l'icone logout (croix rouge) dans la navbar
2. Le cookie `token` doit disparaître
3. Tu es redirigé vers `/login`

### Étape 7: Vérifier les Logs Fastify
Dans le terminal, tu dois voir:
```
{"level":30,"msg":"Traitement callback OAuth avec code: ..."}
{"level":30,"msg":"Authentification réussie pour: TonUsername"}
```

---

## 🚨 Troubleshooting

### Problème: "redirect_uri OAuth2 non valide"
**Cause:** Discord n'a pas le bon URI enregistré

**Solution:**
```
Discord Portal: http://localhost:3006/api/auth/callback
.env: DISCORD_REDIRECT_URI=http://localhost:3006/api/auth/callback
```

### Problème: Cookie ne persiste pas
**Cause:** Paramètre `sameSite` trop strict

**Solution:** Déjà corrigé! (`sameSite: 'lax'`)

### Problème: "Utilisateur non administrateur du serveur"
**Cause:** Tu n'es pas admin du serveur `GUILD_ID`

**Solution:** Modifie `GUILD_ID` ou demande les droits admin

### Problème: Token invalide après 1h
**Normal!** JWT expire après 1h. La route `/api/auth/refresh` peut l'étendre.

### Problème: Pages vides, pas de CSS
**Cause:** Fichiers statiques ne sont pas servis

**Solution:** 
```bash
npm run build:frontend  # Rebuild
npm start               # Redémarrer
```

---

## 📊 Flux d'Authentification Complet

```
┌─────────────────────────────────────────────────────────┐
│                 USER INTERACTIONS                        │
└─────────────────────────────────────────────────────────┘
                            │
                            ↓
         1️⃣  Click "Se connecter" on /login
                            │
                            ↓
         2️⃣  Frontend calls /api/auth/login (Fastify)
                            │
                            ↓
         3️⃣  authService generates OAuth URL with state
                            │
                            ↓
         4️⃣  Redirect to Discord OAuth
                            │
         ┌──────────────────┴──────────────────┐
         ↓                                      ↓
   User Authorizes               Or Denies Access
         │                              │
         ↓                              ↓
   Discord redirects to:        Error (catch)
   /api/auth/callback
         │
         ↓
   5️⃣  Fastify validates state + code
         │
         ↓
   6️⃣  Exchange code for Discord token
         │
         ↓
   7️⃣  Fetch user data + guilds
         │
         ↓
   8️⃣  Verify user is admin of GUILD_ID
         │
         ↓
   9️⃣  Generate JWT token
         │
         ↓
   🔟  Set secure cookie with JWT
         │
         ↓
   1️⃣1️⃣  Redirect to /dashboard
         │
         ↓
   1️⃣2️⃣  Frontend header calls /api/auth/me
         │
         ↓
   1️⃣3️⃣  Display username + avatar in navbar
```

---

## 🔐 Sécurité - Points Importants

✅ **Déjà Implémenté:**
- State validation (CSRF protection)
- HttpOnly cookies (XSS protection)
- JWT signature verification
- Admin check on guild
- Token expiration (1h)

✅ **À Faire en Production:**
- Changer `NODE_ENV=production`
- Utiliser HTTPS (`.env` le détecte automatiquement)
- Utiliser Redis pour les states (au lieu de Map en mémoire)
- Implémenter refresh tokens
- Logger les tentatives échouées

---

## 🚀 Migration vers Pterodactyl

Quand tu déploieras sur Pterodactyl, change juste le `.env`:

```env
# Remplace localhost par ton domaine
FRONTEND_URL=https://ton-domaine.com
BACKEND_URL=https://ton-domaine.com
DISCORD_REDIRECT_URI=https://ton-domaine.com/api/auth/callback

# Change NODE_ENV
NODE_ENV=production
```

Et dans Discord Developer Portal, ajoute le redirect:
```
https://ton-domaine.com/api/auth/callback
```

Tout le reste reste identique! ✅

---

## 📚 Fichiers Modifiés

- ✅ `panel/backend/services/authService.js` - Validation du state
- ✅ `panel/backend/routes/auth.js` - Gestion des cookies + logging
- ✅ `panel/frontend/app/login/page.js` - Design personnalisé
- ✅ `panel/frontend/components/layout/header.js` - Navbar avec avatar Discord

---

**Besoin d'aide?** Vérifie les logs Fastify dans le terminal! 🎯
