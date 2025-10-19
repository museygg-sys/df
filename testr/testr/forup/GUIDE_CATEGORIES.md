# Guide : Organisation des médias par catégories

## Structure des dossiers

```
media/
├── free/                    # Contenu gratuit (selfies)
│   ├── selfie.jpg
│   ├── selfie2.jpg
│   ├── selfie3.jpg
│   └── selfie4.jpg
├── pay/                     # Contenu premium principal
│   ├── prophoto1.jpg
│   ├── prophoto2.jpg
│   ├── provideo1.mp4
│   ├── provideo2.mp4
│   ├── provideo3.mp4
│   ├── body_parts/          # Catégorie : parties du corps
│   │   ├── seins1.mp4       # Exemple : vidéo poitrine
│   │   ├── chatte1.mp4      # Exemple : vidéo intime
│   │   └── levres1.jpg      # Exemple : photo lèvres
│   └── actions/             # Catégorie : actions/mouvements
│       ├── twerk1.mp4       # Exemple : vidéo twerk
│       ├── dance1.mp4       # Exemple : vidéo danse
│       └── booty1.mp4       # Exemple : vidéo fesses
└── preview/                 # Previews pour contenus payants
    ├── vprophoto1.jpg       # Preview de prophoto1.jpg
    ├── vprophoto2.jpg       # Preview de prophoto2.jpg
    ├── vprovideo1.jpg       # Preview de provideo1.mp4
    ├── vprovideo2.jpg       # Preview de provideo2.mp4
    └── vprovideo3.jpg       # Preview de provideo3.mp4
```

## Comment ajouter du contenu

### 1. Contenu gratuit (selfies)
Placez vos selfies dans `media/free/`
- Nommez-les : selfie.jpg, selfie2.jpg, selfie3.jpg, selfie4.jpg

### 2. Contenu premium principal
Placez vos photos/vidéos premium dans `media/pay/`
- Photos : prophoto1.jpg, prophoto2.jpg
- Vidéos : provideo1.mp4, provideo2.mp4, provideo3.mp4

### 3. Contenu catégorisé

#### Parties du corps (body_parts/)
Placez dans `media/pay/body_parts/` :
- Vidéos/photos de seins : seins1.mp4, seins2.jpg, etc.
- Vidéos/photos intimes : chatte1.mp4, chatte2.jpg, etc.
- Vidéos/photos de lèvres : levres1.jpg, levres2.mp4, etc.

#### Actions (actions/)
Placez dans `media/pay/actions/` :
- Vidéos de twerk : twerk1.mp4, twerk2.mp4, etc.
- Vidéos de danse : dance1.mp4, dance2.mp4, etc.
- Vidéos de fesses : booty1.mp4, booty2.mp4, etc.

### 4. Previews
Pour chaque fichier payant, créez un preview dans `media/preview/` :
- Nom du preview : `v` + nom du fichier original + `.jpg`
- Exemple : 
  - Fichier : `provideo1.mp4` → Preview : `vprovideo1.jpg`
  - Fichier : `prophoto1.jpg` → Preview : `vprophoto1.jpg`
  - Fichier : `body_parts/seins1.mp4` → Preview : `vseins1.jpg`

**Important** : Les previews doivent toujours être au format `.jpg` même si le fichier original est une vidéo !

## Fonctionnement automatique

Le bot détecte automatiquement :
1. Si un fichier demandé n'existe pas, il le remplace par un fichier valide aléatoire
2. Les previews sont envoyés automatiquement avant la facture de paiement
3. Les catégories sont utilisées selon les demandes spécifiques des utilisateurs

## Mode Humain

Activez le mode humain dans le panneau web (Configuration) :
- ✅ Activé : Le bot attend 5-10 minutes avant de répondre (comportement naturel)
- ❌ Désactivé : Le bot répond rapidement (2-5 secondes)

Parfait pour simuler un comportement humain réaliste !
