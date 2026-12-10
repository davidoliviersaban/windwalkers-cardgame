# Windwalker Web -- Agent Context

## Vue d'ensemble

Editeur de cartes hexagonales pour Windwalkers. Application purement client-side (pas de backend, pas de DB, pas d'API). Sert a designer les plateaux de jeu par chapitre.

## Stack technique

| Couche | Technologie | Version |
|--------|------------|---------|
| Framework | Next.js (App Router) | ^16.5.1 |
| Langage | TypeScript (strict) | ^6.0.3 |
| UI | React | ^19.2.3 |
| Styling | Tailwind CSS (config CSS-first) | ^4.3.5 |
| Lint | ESLint (flat config) | ^10.16.0 |
| Font | Geist Sans | ^1.3.1 |
| Package Manager | pnpm | 12.28.0 |
| Dev Server | Turbopack (`next dev --turbo`) | built-in |
| Scaffolding | create-t3-app | v7.38.1 |

**Non utilise** (malgre le boilerplate T3): tRPC, Prisma/Drizzle, NextAuth, API routes.

## Commandes

```bash
pnpm install          # Installer les dependances
pnpm dev              # Dev server (http://localhost:3000)
pnpm build            # Build production
pnpm check            # ESLint + tsc --noEmit
pnpm lint             # ESLint seul
pnpm typecheck        # TypeScript seul
pnpm format:write     # Prettier auto-format
pnpm format:check     # Prettier en verification
```

Build, check et format:check sont tous verts (zero erreur, zero
avertissement).

## Configuration de l'outillage

| Fichier | Role |
|---------|------|
| `eslint.config.js` | Flat config ESLint 10 (plus de `.eslintrc.cjs`) |
| `src/styles/globals.css` | Config Tailwind 4: `@import "tailwindcss"`, `@source`, `@theme` (plus de `tailwind.config.ts`) |
| `postcss.config.js` | Utilise `@tailwindcss/postcss` |
| `prettier.config.js` | `tailwindStylesheet` pointe sur globals.css (Tailwind 4 n'a plus de fichier de config a decouvrir) |
| `globals.d.ts` | Declare `*.css` (TS 6+ verifie les imports a effet de bord) |

**TypeScript 6, pas 7:** typescript-eslint refuse explicitement TS 7
(cf. typescript-eslint#10940) et recommande l'API TS 6 en attendant.
Le passage a TS 7 cassera le lint jusqu'a ce que l'amont suive.

**pnpm 12** active par defaut un controle supply-chain
(`minimumReleaseAge`) qui rejette les paquets publies trop recemment.
`@types/node` est epingle a 26.6.11 pour cette raison: ne pas le passer
a une version du jour sans verifier `pnpm install --frozen-lockfile`.
Lockfile en v9. Un seul lockfile: `pnpm-lock.yaml` (pas de
`package-lock.json`).

## Architecture

```
windwalker-web/src/
├── app/
│   ├── layout.tsx              # Root layout (Geist Sans, full-height)
│   ├── page.tsx                # Page unique: ZoomProvider > HexGridEditor
│   └── not-found.tsx           # 404
├── components/
│   ├── HexGridEditor.tsx       # Orchestrateur principal (etat, hooks, props)
│   ├── GridCanvas.tsx          # Canvas SVG avec rendu virtuel (viewport)
│   ├── NavBar.tsx              # Barre haute: titre, save/load/print/clear, zoom
│   ├── ToolBar.tsx             # Panneau lateral: palette terrains + batiments
│   └── Print.tsx               # Export: render Canvas -> WebP download
├── hex/
│   ├── Hexagon.tsx             # Composant SVG hexagone (pur, sans etat ni effet)
│   ├── CanvasFromTiles.tsx     # Render tiles -> HTML Canvas (pour export)
│   └── utilities.tsx           # Math hex: hexToPixel, pixelToHex, hexPoints, computeViewport
├── models/
│   └── Tile.tsx                # Interface Tile {q, r, type, name, color, img} + createTile()
├── assets/
│   ├── assets.tsx              # Registre des 20 assets (8 terrains + 12 batiments) + SVG patterns
│   ├── IconComponents.tsx      # Composants SVG inline (Mountain, Tree, Water, Village, etc.)
│   ├── convertSvgToImage.tsx   # Conversion SVG -> raster (PNG/WebP/AVIF)
│   └── ImageFromCanvas.tsx     # Canvas -> data URL
├── providers/
│   └── ZoomProvider.tsx        # Context React pour zoom (7 niveaux: 0.25x-2x)
├── hooks/
│   ├── useContainerSize.ts     # ResizeObserver sur le conteneur canvas
│   ├── useZoomOffset.ts        # Recalcul offset lors du zoom (centre stable)
│   ├── usePanHandlers.ts       # Pan (middle-click / Shift+drag) + Ctrl+wheel zoom
│   └── useErrorHandler.ts      # Error boundary global (window.onerror)
└── utils/
    ├── mapOperations.ts        # Load/save JSON, print, gestion clics hex
    └── hexVisibility.ts        # Calcul des hex visibles dans le viewport
```

## Modele de donnees

Pas de DB. Les maps sont des fichiers JSON:

```typescript
interface Tile {
    q: number;      // Coordonnee hex axiale (colonne)
    r: number;      // Coordonnee hex axiale (ligne)
    type: string;   // "terrain" | "building"
    name: string;   // "mountain", "Aberlaas", etc.
    color: string;  // Couleur fallback hex
    img: string;    // Chemin vers PNG dans public/terrain/
}
```

Format de fichier map:
```json
{
  "title": "Windwalker-Chapter1",
  "grid": [ { "q": 3, "r": 17, ... } ],
  "metadata": { "createdAt": "...", "name": "Windwalker map" }
}
```

4 maps pre-construites dans `public/Windwalker-Chapter{1-4}.json`.

## Assets images

20 PNG dans `public/terrain/`:
- 8 terrains: plain, mountain, forest, hut, water, desert, swamp, ice
- 12 batiments: villes (Aberlaas, Portchoon, Chawondasee, Alticcio, Campboban), villages (rouge, bleu, vert), lieux speciaux, challenges

## Interactions utilisateur

- **Clic gauche** sur hex: poser/retirer un asset
- **Middle-click drag** ou **Shift+drag**: pan
- **Ctrl/Cmd+scroll**: zoom
- **Scroll simple**: pan
- UI en francais ("Sauvegarder", "Importer", "Imprimer", "Effacer", "Terrains", "Batiments")

## Points d'attention

- Application single-page, pas de routing reel
- Le rendu hex est en SVG avec des `<pattern>` pour les textures (via `loadImageAssetsToSvg`)
- Le remplissage d'une tuile passe par `hexFill()` (assets.tsx), derive du
  registre d'assets de facon synchrone. Les ids de `<pattern>` sont indexes
  sur le champ `name` d'un asset, pas sur sa cle dans `Assets` (les deux
  divergent: cle `nordska` -> name `ice`). Ne pas revenir a une recherche
  DOM par `getElementById`: cela imposait un `useEffect` + un garde
  `mounted` qui bloquait le premier rendu.
- Le rendu ne montre que les hex visibles dans le viewport (virtualisation)
- L'export utilise un pipeline SVG -> Canvas -> WebP
- Pas de tests
