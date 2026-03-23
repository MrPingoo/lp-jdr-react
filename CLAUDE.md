# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start development server with HMR (http://localhost:5173)
npm run build     # Production build to /dist
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

## Architecture

This is a French-language D&D-style text adventure SPA built with React 19, React Router v7, and Vite.

**Backend**: Expects a REST API at `http://localhost:8080/api`. All API calls go through `src/services/api.js`, which is a centralized Axios instance with a JWT request interceptor. The token is stored in localStorage under the key `token`. If the API is unavailable, several pages have local fallback/simulation logic.

**Routing**: Defined in `src/App.jsx` using React Router v7. Routes:
- `/` → Login
- `/register` → Register
- `/characters` → Character list (protected)
- `/characters/create` → Character creation form
- `/game/:gameId` → Game interface

**Auth flow**: Login/Register store the JWT in localStorage. The Axios interceptor in `api.js` automatically attaches it. No global auth context — each page component checks `localStorage.getItem('token')` directly.

**Pages** (`src/pages/`): Each page is self-contained with its own state, API calls, and a co-located CSS file (e.g., `CharacterCreate.jsx` + `CharacterCreate.css`).

**Game page** (`src/pages/Game.jsx`): The most complex component. Features a chat log, AI-driven narrative via `POST /games/{gameId}/message`, d20 dice rolling via `POST /games/{gameId}/roll`, HP/XP tracking, and a hardcoded companion system.

**Styling**: Pure CSS with CSS variables, no preprocessor. The medieval fantasy theme (dark stone/leather/gold palette) and custom Google Fonts (Cinzel, Crimson Text, MedievalSharp) are loaded in `index.html`. Global theme classes are in `src/App.css`.

**Components directory** (`src/components/`): Currently empty — UI logic lives directly in page components.

## Documentation

Toute documentation doit être ajoutée dans le dossier `docs/` à la racine du projet react.

## Stack

- React 19 / Vite 7 / React Router DOM 7
- Axios for HTTP (with auth interceptor)
- ESLint 9 (flat config in `eslint.config.js`)
- JSX only — no TypeScript compilation despite `@types` packages being present
