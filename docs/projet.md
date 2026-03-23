# Documentation Projet — React D&D Adventure

## Présentation

Application web SPA (Single Page Application) de jeu de rôle textuel inspiré de Donjons & Dragons. Le joueur crée un personnage, puis interagit avec un maître du donjon piloté par IA via une interface de chat narrative.

L'interface est entièrement en français, avec un thème médiéval fantasy (palette sombre, typographies Cinzel / Crimson Text / MedievalSharp).

---

## Stack technique

| Outil | Version | Rôle |
|---|---|---|
| React | 19 | UI |
| Vite | 7 | Bundler / dev server |
| React Router DOM | 7 | Routing SPA |
| Axios | — | Appels HTTP |
| ESLint | 9 | Linting (flat config) |

> Pas de TypeScript — uniquement du JSX malgré la présence de `@types` dans les dépendances.

---

## Lancer le projet

```bash
npm install        # Installer les dépendances
npm run dev        # Serveur de développement → http://localhost:5173
npm run build      # Build de production → /dist
npm run preview    # Prévisualiser le build de production
npm run lint       # Vérifier le code avec ESLint
```

Le backend est attendu sur `http://localhost:8080/api`. En son absence, plusieurs pages basculent sur un mode simulation local.

---

## Structure des fichiers

```
react/
├── docs/                        # Documentation du projet
├── public/
├── src/
│   ├── assets/
│   │   └── images/              # Illustrations de races (elfe, gnome, humain, naim, orc, tiefling)
│   ├── components/              # (vide — UI directement dans les pages)
│   ├── pages/
│   │   ├── Login.jsx / Auth.css
│   │   ├── Register.jsx
│   │   ├── CharacterList.jsx / CharacterList.css
│   │   ├── CharacterCreate.jsx / CharacterCreate.css
│   │   └── Game.jsx / Game.css
│   ├── services/
│   │   └── api.js               # Couche HTTP centralisée (Axios)
│   ├── App.jsx                  # Routing + garde d'authentification
│   ├── App.css                  # Variables CSS globales + thème
│   └── main.jsx                 # Point d'entrée React
├── index.html                   # Fonts Google (Cinzel, Crimson Text, MedievalSharp)
├── CLAUDE.md
└── package.json
```

---

## Routing

Défini dans `src/App.jsx` via React Router v7.

| Route | Composant | Accès |
|---|---|---|
| `/` | Redirige vers `/characters` | — |
| `/login` | `Login` | Public |
| `/register` | `Register` | Public |
| `/characters` | `CharacterList` | Authentifié |
| `/character/create` | `CharacterCreate` | Authentifié |
| `/game/:characterId` | `Game` | Authentifié |

La garde d'authentification (`PrivateRoute`) vérifie la présence du token JWT dans le `localStorage`. En l'absence de token, l'utilisateur est redirigé vers `/login`.

---

## Authentification

- Stockage : JWT dans `localStorage` sous la clé `token`
- Injection automatique : l'intercepteur Axios dans `api.js` ajoute le header `Authorization: Bearer <token>` à chaque requête
- Pas de contexte global React — chaque page lit le token directement via `localStorage.getItem('token')`
- Déconnexion : `logoutUser()` supprime le token du localStorage

---

## Service API (`src/services/api.js`)

Toutes les fonctions retournent la `data` de la réponse Axios.

### Authentification

| Fonction | Méthode | Endpoint | Description |
|---|---|---|---|
| `loginUser(email, password)` | POST | `/login` | Connecte l'utilisateur, stocke le token |
| `registerUser(email, password, username)` | POST | `/register` | Crée un compte |
| `logoutUser()` | — | — | Supprime le token du localStorage |

### Personnages

| Fonction | Méthode | Endpoint | Description |
|---|---|---|---|
| `getCharacters()` | GET | `/characters` | Liste tous les personnages de l'utilisateur |
| `getCharacter(id)` | GET | `/characters/:id` | Récupère un personnage par ID |
| `createCharacter(data)` | POST | `/characters` | Crée un nouveau personnage |
| `deleteCharacter(id)` | DELETE | `/characters/:id` | Supprime un personnage |

### Jeu

| Fonction | Méthode | Endpoint | Description |
|---|---|---|---|
| `startGame(characterId)` | POST | `/games` | Démarre une partie pour un personnage |
| `sendGameMessage(gameId, message)` | POST | `/games/:id/message` | Envoie une action / dialogue au MJ IA |
| `rollDice(gameId, diceType)` | POST | `/games/:id/roll` | Lance un dé côté serveur |

---

## Pages

### Login (`/login`)
Formulaire email + mot de passe. En cas de succès, stocke le token et redirige vers `/characters`. Met à jour l'état `isAuthenticated` dans `App`.

### Register (`/register`)
Formulaire d'inscription (email, mot de passe, pseudo). Redirige vers `/login` après création du compte.

### CharacterList (`/characters`)
Liste les personnages de l'utilisateur. Chaque carte affiche le nom, la classe, la race et les statistiques principales. Actions disponibles : jouer (→ `/game/:id`) et supprimer. Bouton de création (→ `/character/create`).

### CharacterCreate (`/character/create`)
Formulaire de création en deux sections :

**Identité**
- Prénom, Nom
- Classe : Guerrier, Mage, Voleur, Clerc, Rôdeur
- Race : Humain, Elfe, Nain, Halfelin, Orque

**Compétences** (sliders 0–20)
- Force, Dextérité, Constitution, Intelligence, Sagesse, Charisme
- Compteur de points total affiché (/ 120)

### Game (`/game/:characterId`)
Page principale du jeu. Mise en page deux colonnes :

**Sidebar gauche (1/3)**
- Nom du personnage + picto de race (image depuis `assets/images/`)
- Tags classe / race
- Barre de vie (HP calculés : `50 + constitution × 5`)
- Barre d'expérience (XP / 100)
- Stats rapides : FOR, DEX, CON, INT, SAG, CHA
- Liste des compagnons avec mini-barres de vie

**Zone principale (2/3)**
- Journal d'aventure (log narratif scrollable)
- Zone de saisie + bouton "Dé 20" + bouton "Parler"
- Overlay animé lors du lancer de dé

**Picto de race** : l'image affichée à droite du nom du joueur est sélectionnée via le mapping suivant :

| Race | Fichier image |
|---|---|
| Elfe | `elfe.png` |
| Gnome | `gnome.png` |
| Humain | `humain.png` |
| Nain | `naim.png` |
| Orc | `orc.png` |
| Tiefling | `tiefling.png` |

**Mode simulation locale** : si le backend est indisponible, la page génère des réponses narratives aléatoires tenant compte des statistiques du personnage (force, dextérité, intelligence).

---

## Styles

- CSS pur avec variables CSS, sans préprocesseur
- Variables globales définies dans `App.css` (couleurs, polices)
- Chaque page possède son propre fichier CSS co-localisé
- Polices chargées via Google Fonts dans `index.html` :
  - **Cinzel** — titres
  - **Crimson Text** — texte narratif
  - **MedievalSharp** — affichage

---

## Données d'un personnage

```json
{
  "id": 1,
  "firstName": "Aragorn",
  "lastName": "Elessar",
  "class": "Guerrier",
  "race": "Humain",
  "strength": 14,
  "dexterity": 12,
  "constitution": 13,
  "intelligence": 10,
  "wisdom": 11,
  "charisma": 8
}
```