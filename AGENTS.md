# Windwalkers Card Game -- Agent Context

## Projet

Windwalkers est un jeu de plateau/cartes cooperatif (1-3 joueurs) inspire de "La Horde du Contrevent" d'Alain Damasio. Les joueurs guident une Horde de personnages a travers un monde balaye par des vents mortels, en affrontant des epreuves de des sur un plateau hexagonal.

- **Auteur:** David Saban
- **Langues:** FR principalement, EN pour certains docs

## Architecture du projet

```
windwalkers-cardgame/
├── bga-windwalkers/          # Module Board Game Arena (PHP/JS/CSS) -- LE COEUR ACTIF
│   └── AGENTS.md             # Contexte detaille BGA
├── windwalker-web/           # Editeur de cartes hexagonales (Next.js/T3 Stack)
│   └── AGENTS.md             # Contexte detaille Web
├── src/
│   ├── main/ruby/            # Generation des cartes imprimables (Squib)
│   │   ├── horde_cards.rb    # Genere les cartes personnages (PNG)
│   │   └── land_cards.rb     # Genere les tuiles terrain hexagonales (PNG)
│   └── resources/            # Donnees source + assets graphiques
│       ├── horde_cards.xlsx  # Donnees de tous les personnages
│       ├── land_cards.csv    # Donnees de toutes les tuiles
│       ├── *.yml             # Layouts Squib (Vlayout, Vcards, lands-*, wind)
│       ├── images/           # ~113 portraits de personnages + consommables
│       ├── terrain/          # Fonds de tuiles (Midjourney) + villes/villages
│       ├── card-items/       # SVG composites (positions, villes, villages)
│       ├── helpers/          # Icones inline (des, vent, actions, moral)
│       └── wind/             # Images des jetons vent
├── scripts/                  # Scripts utilitaires
├── printable/                # Version imprimable
├── games_log/                # Logs de parties
└── *.md                      # Documentation (regles, lexique, feedback, etc.)
```

**A ignorer:** Les fichiers Scala (`*.scala`, `build.sbt`) sont obsoletes.

## Documentation disponible

| Fichier | Contenu |
|---------|---------|
| `readme.md` | Regles completes (FR, 617 lignes) |
| `resume.md` | Resume des regles (FR) |
| `resume-en.md` | Resume des regles (EN) |
| `rules-memory.md` | Cheat-sheet compact des regles |
| `lexicon.md` | Lexique des icones du jeu |
| `BGA_MIGRATION_PLAN.md` | Plan de migration BGA avec etat d'avancement |
| `2-players-version.md` | Variante 2 joueurs |
| `other-ideas.md` | Brainstorming game design |
| `Feedback Designer.md` | Retours designer |

## Etat d'avancement BGA

- Phase 0-4 (Setup, DB, Backend, Frontend): structure complete
- Pouvoirs des personnages: en cours (beaucoup de `is_available: false`)
- Phase 5-6 (Tests, Publication): a faire
- Tests: PHPUnit pour dice matching uniquement

---

## Digest des regles du jeu

### Composants

- **Des:**
  - Bleu (Horde): des du joueur pour contrer l'epreuve
  - Blanc (turbulences): aleas de l'epreuve
  - Vert (terrain): effets de la tuile, se resolvent en premier
  - Noir (fatalite): des speciaux, contres uniquement par des violets
  - Violet (destin): repondent aux noirs, modifiables uniquement par le Moral
- **Jetons vent:** force 1-6, indiquent combien de des de la Horde doivent montrer la meme valeur
- **Cartes Hordiers:** 54 personnages avec pouvoirs (utilisables une fois par repos)
- **Tuiles hexagonales:** terrains, villes, villages, lieux speciaux

### Positions dans la Horde (8 personnages)

| Position | Nombre | Couleur | Role |
|----------|--------|---------|------|
| Traceur | 1 | Terracotta (#B83002) | Leader/eclaireur |
| Fer | 2 | Terracotta (#B83002) | Front/protection |
| Pack | 3 | Bleu (#026FB8) | Milieu/soutien |
| Traine | 2 | Vert (#5DB834) | Arriere-garde |

### Sequence de tour

1. **Choix:** Repos (recuperer des + effet tuile) ou Perseverer (perdre 1 de, continuer)
2. **Direction:** placer la Horde entre deux tuiles adjacentes
3. **Vent:** piocher un jeton vent (force 1-6)
4. **Lancer les des:** Horde vs epreuve avec 3 contraintes:
   - **Somme:** somme des bleus >= somme de l'epreuve
   - **Vent:** N des de la Horde doivent montrer la meme valeur (N = force du vent)
   - **Terrain:** les verts se resolvent d'abord
   - **Fatalite:** noirs contres par violets (canal separe, pas affectes par le vent)
5. **Resolution:** Reussite = avancer + effets tuile | Echec = rester + perdre 1 Hordier

### Moral

- Depenser du Moral pour: +/-1 sur un de, relancer tous les des, interagir avec bonus/malus de tuiles
- Les des violets ne sont modifiables que via le Moral

### Types de tuiles

| Type | Passage | Repos |
|------|---------|-------|
| Terrain | +/- Moral | Reposer 1 Hordier |
| Ville | +1 Moral, repos 1, recruter (Fer+Pack+Traine) | Tous recuperent |
| Village | Repos 1, recruter (1 type) | Tous recuperent |
| Special | Defis additionnels (noirs/violets) | Effets uniques |

### Scoring (fin de chapitre)

- Progression: 1 pt/tuile traversee
- Perseverance: +1,+2,+3,+4,+5,+6 pts cumules
- Moral restant: 1 pt/Moral
- Hordiers restants: 2 pts/Hordier
- Furevents (vent force 6): 3 pts
- Bonus de chapitre: +5 pts
- **PAR golf:** Ch1=2j, Ch2=4j, Ch3=3j, Ch4=4j. BIRDIE(-1), EAGLE(-2), BOGGEY(+1)

### Lexique des actions

| Terme | Signification |
|-------|--------------|
| Engager (tap) | Fatiguer un Hordier (pouvoir utilise) |
| Redresser (untap) | Restaurer un Hordier |
| Defausser (discard) | Abandonner un Hordier |
| Recruter | Ajouter un Hordier depuis une ville/village |
| Campement | Phase de repos |
| Tier 1/2/3 | Niveau de difficulte/puissance de la carte |
| Furevent | Vent de force 6 |

### Donnees source

- **Personnages:** `src/resources/horde_cards.xlsx` -- toutes les stats, pouvoirs, tiers, positions
- **Tuiles:** `src/resources/land_cards.csv` -- 21 tuiles avec des (blanc/vert/noir), moral, recrutement, chapitre
- **Chapitres:** `bga-windwalkers/modules/material/chapters.inc.php` -- grilles hexagonales par chapitre
