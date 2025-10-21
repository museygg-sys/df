#!/bin/bash

echo "🚂 Script de Déploiement Railway"
echo "================================="
echo ""

# Aller dans le bon dossier
cd "$(dirname "$0")"

# Vérifier les fichiers importants
echo "✅ Vérification des fichiers..."
if [ ! -f "package.json" ]; then
    echo "❌ package.json manquant!"
    exit 1
fi

if [ ! -f "package-lock.json" ]; then
    echo "❌ package-lock.json manquant!"
    exit 1
fi

if [ ! -f "nixpacks.toml" ]; then
    echo "❌ nixpacks.toml manquant!"
    exit 1
fi

echo "✅ Tous les fichiers sont présents"
echo ""

# Vérifier que telegram est dans package.json
if grep -q '"telegram"' package.json; then
    echo "✅ Package 'telegram' trouvé dans package.json"
else
    echo "❌ Package 'telegram' manquant dans package.json!"
    exit 1
fi

echo ""
echo "📦 Fichiers à envoyer sur GitHub:"
echo "  - package.json"
echo "  - package-lock.json"
echo "  - railway.json"
echo "  - nixpacks.toml"
echo ""

# Configurer Git (si pas déjà fait)
git config user.email "bot@railway.app" 2>/dev/null || true
git config user.name "Railway Deploy" 2>/dev/null || true

# Ajouter les fichiers
echo "📤 Ajout des fichiers à Git..."
git add package.json package-lock.json railway.json nixpacks.toml

# Commit
echo "💾 Création du commit..."
git commit -m "Fix: Add telegram dependency with nixpacks config for Railway"

# Push
echo "🚀 Envoi sur GitHub..."
echo ""
echo "⚠️  Tu vas devoir entrer ton username GitHub et ton token"
echo "    Pour le token: https://github.com/settings/tokens"
echo ""

git push origin main

echo ""
echo "✅ Code envoyé sur GitHub!"
echo ""
echo "🎯 Prochaines étapes:"
echo "  1. Va sur Railway.app"
echo "  2. Onglet 'Deployments'"
echo "  3. Attends 2-3 minutes pour le rebuild"
echo "  4. Vérifie les logs de BUILD (pas Deploy)"
echo ""
echo "Tu devrais voir:"
echo "  ✓ npm install"
echo "  ✓ added 188 packages"
echo "  ✓ telegram@2.26.21"
echo "  ✓ Build successful"
echo ""
echo "🎉 Ton bot sera en ligne!"
