# 📤 Guide : Upload du Projet sur GitHub

Guide complet pour uploader ton bot Telegram sur GitHub en 5 minutes.

---

## 🎯 Étape 1 : Créer un Repository sur GitHub

### **1.1 Aller sur GitHub**

1. Va sur [github.com](https://github.com)
2. Connecte-toi à ton compte (ou crée-en un si tu n'en as pas)

### **1.2 Créer un Nouveau Repository**

1. Clique sur le **bouton vert "New"** (en haut à gauche)
   - Ou va directement sur : https://github.com/new

2. **Remplis les informations :**
   - **Repository name** : `telegram-onlyfans-bot` (ou le nom que tu veux)
   - **Description** : `AI-powered Telegram userbot with payment system`
   - **Visibility** : 
     - ✅ **Private** (recommandé - ton code restera secret)
     - ⚠️ Public (tout le monde peut voir ton code)
   
3. **NE COCHE PAS** les options suivantes :
   - ❌ Add a README file
   - ❌ Add .gitignore
   - ❌ Choose a license
   
   (On a déjà ces fichiers dans le projet)

4. Clique sur **"Create repository"**

---

## 💻 Étape 2 : Préparer ton Projet Localement

### **2.1 Ouvrir le Terminal Replit**

Dans Replit, ouvre le **Shell** (onglet en bas)

### **2.2 Naviguer vers le Projet**

```bash
cd testr/testr/forup
```

### **2.3 Vérifier que .gitignore est Bon**

```bash
cat .gitignore
```

Tu dois voir quelque chose comme :
```
node_modules/
.env
*.session
*.log
```

✅ Si oui, c'est bon ! Les fichiers sensibles ne seront pas uploadés.

---

## 🚀 Étape 3 : Initialiser Git et Upload

### **3.1 Initialiser Git**

```bash
git init
```

**Résultat attendu :** `Initialized empty Git repository`

### **3.2 Ajouter Tous les Fichiers**

```bash
git add .
```

Cette commande ajoute tous les fichiers (sauf ceux dans .gitignore)

### **3.3 Faire le Premier Commit**

```bash
git commit -m "Initial commit - Telegram bot ready for Railway"
```

**Résultat attendu :** Liste des fichiers ajoutés

### **3.4 Renommer la Branche en 'main'**

```bash
git branch -M main
```

(GitHub utilise 'main' par défaut maintenant, plus 'master')

### **3.5 Connecter au Repository GitHub**

**⚠️ IMPORTANT :** Remplace `TON_USERNAME` et `TON_REPO` par tes vraies valeurs !

```bash
git remote add origin https://github.com/TON_USERNAME/TON_REPO.git
```

**Exemple :**
```bash
git remote add origin https://github.com/john123/telegram-onlyfans-bot.git
```

💡 **Astuce :** Tu peux copier cette commande directement depuis ta page GitHub (elle s'affiche après création du repo)

### **3.6 Pousser le Code sur GitHub**

```bash
git push -u origin main
```

**GitHub va te demander de t'authentifier :**

#### **Option A : Token Personnel (Recommandé)**

1. GitHub va te demander username et password
2. Pour le **password**, utilise un **Personal Access Token** :
   - Va sur : https://github.com/settings/tokens
   - Clique sur **"Generate new token (classic)"**
   - Nom : `Replit Upload`
   - Sélectionne : `repo` (full control)
   - Génère le token
   - **COPIE LE TOKEN** (tu ne pourras le voir qu'une fois !)
   - Colle-le comme password dans le terminal

#### **Option B : GitHub CLI (Plus Rapide)**

```bash
# Installer GitHub CLI
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
sudo apt update
sudo apt install gh

# Se connecter
gh auth login

# Pousser le code
git push -u origin main
```

---

## ✅ Étape 4 : Vérifier que ça a Marché

1. Va sur ton repository GitHub : `https://github.com/TON_USERNAME/TON_REPO`
2. Tu dois voir tous tes fichiers :
   - ✅ `start.js`, `index.js`, `server.js`, etc.
   - ✅ `README.md`, `RAILWAY_DEPLOY.md`
   - ✅ Dossier `media/`, `views/`, etc.
   - ❌ PAS de `node_modules/` (trop gros, exclu par .gitignore)
   - ❌ PAS de `.env` (secret, exclu par .gitignore)

---

## 🔄 Modifications Futures

Quand tu changes ton code et veux mettre à jour GitHub :

```bash
cd testr/testr/forup

# Ajouter les changements
git add .

# Commit avec un message descriptif
git commit -m "Description de ce que tu as changé"

# Pousser sur GitHub
git push
```

**Exemples de messages de commit :**
```bash
git commit -m "Fix: Correction du payment bot"
git commit -m "Add: Nouveau système de mass DM"
git commit -m "Update: Amélioration de l'UI admin panel"
```

---

## 🔐 Sécurité : Vérifications Importantes

### ✅ **Checklist de Sécurité**

Avant de push, vérifie que ces fichiers **NE SONT PAS** dans ton repo GitHub :

- ❌ `.env` (contient tes clés API)
- ❌ Fichiers `.session` (accès à ton compte Telegram)
- ❌ `node_modules/` (dossier trop gros)
- ❌ Logs avec informations sensibles

### 🚨 **Si tu as accidentellement upload un secret :**

1. **Révoque immédiatement** la clé API compromise
2. Supprime le fichier du repo :
   ```bash
   git rm --cached .env
   git commit -m "Remove .env from tracking"
   git push
   ```
3. Régénère une nouvelle clé API
4. Ajoute `.env` au `.gitignore` si pas déjà fait

---

## 🆘 Problèmes Courants

### **Erreur : "fatal: not a git repository"**
```bash
# Tu n'es pas dans le bon dossier
cd testr/testr/forup
git init
```

### **Erreur : "remote origin already exists"**
```bash
# Supprimer l'ancien remote
git remote remove origin

# Ajouter le nouveau
git remote add origin https://github.com/TON_USERNAME/TON_REPO.git
```

### **Erreur : "failed to push some refs"**
```bash
# Forcer le push (attention, écrase les changements distants)
git push -u origin main --force
```

### **Erreur : "Authentication failed"**
```bash
# Utilise un Personal Access Token au lieu du mot de passe
# Voir "Option A : Token Personnel" ci-dessus
```

---

## 📊 Vérifier l'Upload

### **Commandes Utiles :**

```bash
# Voir le statut Git
git status

# Voir l'historique des commits
git log --oneline

# Voir les remotes configurés
git remote -v

# Voir quels fichiers seront ignorés
git status --ignored
```

---

## 🎉 Résumé en 5 Commandes

Si tu connais déjà Git, voici le résumé ultra-rapide :

```bash
cd testr/testr/forup
git init
git add .
git commit -m "Initial commit - Telegram bot ready for Railway"
git branch -M main
git remote add origin https://github.com/TON_USERNAME/TON_REPO.git
git push -u origin main
```

---

## ➡️ Prochaine Étape : Railway

Une fois ton code sur GitHub, tu peux le déployer sur Railway :

📖 Voir [RAILWAY_DEPLOY.md](./RAILWAY_DEPLOY.md)

---

**✅ C'est tout ! Ton code est maintenant sauvegardé et versionné sur GitHub.**
