# BGA Windwalkers -- Agent Context

## Vue d'ensemble

Module Board Game Arena pour Windwalkers. Jeu cooperatif 1-3 joueurs sur plateau hexagonal avec confrontations de des et gestion de Horde.

## Stack technique

- **Backend:** PHP 8.x (framework BGA Studio)
- **Frontend:** JavaScript vanilla (framework BGA `ebg/core/gamegui`)
- **CSS:** Custom properties, pas de preprocesseur
- **Tests:** PHPUnit 9 (via Composer)
- **Lint JS:** ESLint 10 flat config (`eslint.config.js`)
- **Deploy:** SFTP vers BGA Studio

## Architecture PHP

La classe principale `Windwalkers extends Table` (dans `windwalkers.game.php`, ~1567 lignes) compose **9 traits PHP** :

| Trait | Fichier | Lignes | Responsabilite |
|-------|---------|--------|----------------|
| `WW_Confrontation` | `modules/WW_Confrontation.php` | 3269 | Lancer de des, pouvoirs des personnages, resolution, elimination |
| `WW_Draft` | `modules/WW_Draft.php` | 1177 | Phase de draft, selection des Hordiers, gestion du deck |
| `WW_Setup` | `modules/WW_Setup.php` | 349 | Initialisation de partie, placement des tuiles |
| `WW_PlayerHelper` | `modules/WW_PlayerHelper.php` | 219 | Helpers joueur (moral, position, stats) |
| `WW_Movement` | `modules/WW_Movement.php` | 167 | Deplacement sur la grille hex, repos, perseverance |
| `WW_Dice` | `modules/WW_Dice.php` | 117 | Logique des des (matching, consumption) |
| `WW_HexGrid` | `modules/WW_HexGrid.php` | 74 | Coordonnees hexagonales, adjacence |
| `WW_Validation` | `modules/WW_Validation.php` | 47 | Validation des actions joueur |
| `WW_WindToken` | `modules/WW_WindToken.php` | 38 | Gestion des jetons vent |

### Fichiers de configuration BGA

| Fichier | Role |
|---------|------|
| `states.inc.php` | Machine a etats (21 etats) |
| `material.inc.php` | Aggrege les fichiers material/ |
| `gameoptions.json` | Options de jeu (mode, chapitre, difficulte) |
| `stats.json` | 42 statistiques (score, personnages, etc.) |
| `gameinfos.inc.php` | Metadonnees du jeu |
| `dbmodel.sql` | Schema DB (5 tables) |
| `windwalkers.action.php` | Points d'entree des actions joueur |

### Donnees material (modules/material/)

| Fichier | Contenu |
|---------|---------|
| `constants.inc.php` | Constantes globales du jeu |
| `character_types.inc.php` | Types de positions (traceur, fer, pack, traine) |
| `characters.inc.php` | 54+ personnages avec pouvoirs (`power_code`, `is_available`) |
| `terrains.inc.php` | Types de terrain avec des requis |
| `buildings.inc.php` | Villes, villages, lieux speciaux |
| `wind.inc.php` | Jetons vent |
| `chapters.inc.php` | Grilles hexagonales par chapitre (arrays PHP, pas JSON) |

### Chapitres (modules/chapters/)

Les fichiers `chapter1-4.json` sont du legacy/reference. Les donnees actives sont dans `chapters.inc.php` car BGA interdit `file_get_contents`.

## Machine a etats (21 etats)

```
gameSetup(1) -> draftHorde(2,3) -> playerTurn(10)
  -> revealWind(20) -> preConfrontation(25) -> confrontation(26) -> confrontationPower(35)
     -> applyTileSuccess(40) / loseHordier(45,46)
        -> recruitment(55,56)
        -> endChapter(60,65,66,67)
  -> rest(30,31,32)
  -> nextPlayer(70,75)
  -> finalScoring(98) -> gameEnd(99)
```

Etats cles:
- **2-3:** Draft de la Horde (selection de 8 personnages)
- **10:** Tour principal (choix: bouger ou repos)
- **25-26:** Confrontation (lancer de des, utilisation de pouvoirs)
- **35:** Activation d'un pouvoir de personnage
- **40:** Succes (effets de tuile, recrutement possible)
- **45-46:** Echec (abandonner un Hordier)
- **55-56:** Recrutement en ville/village
- **60-67:** Fin de chapitre (scoring, transition)

## Architecture JavaScript

Fichier unique `windwalkers.js` (~6700 lignes) avec **10 modules internes** + classe principale:

| Module | Role |
|--------|------|
| `WW_Utils` | Helpers generiques |
| `WW_DOM` | Manipulation DOM |
| `WW_CONST` | Constantes client |
| `WW_PHASES` | Gestion des phases de jeu |
| `WW_State` | Etat client |
| `WW_CardPreview` | Preview des cartes au survol |
| `WW_PendingActions` | Batch optimiste d'actions moral avant commit serveur |
| `WW_Hex` | Rendu et interaction grille hex |
| `WW_PowerMode` | UI d'activation des pouvoirs |
| `WW_Dice` | Rendu et animation des des |
| `WW_Cards` | Gestion des cartes personnages |
| `WW_Player` | Panel joueur (moral, des, repos) |

Classe principale: `bgagame.windwalkers extends ebg.core.gamegui`

### Pattern notable: PendingActions

`WW_PendingActions` permet au joueur de batched des modifications de moral cote client avant de les envoyer au serveur via `actBatchActions()`. Cela offre une UX fluide pour les sequences de +/-1 moral.

## Base de donnees (5 tables)

| Table | Colonnes cles |
|-------|--------------|
| `player` (etendu) | `player_moral`, `player_position_q/r`, `player_chapter`, `player_day`, `player_surpass_count` |
| `card` | `card_type` (traceur/fer/pack/traine), `card_type_arg` (ID personnage), `card_location`, `card_power_used` |
| `tile` | `tile_q`, `tile_r`, `tile_type`, `tile_name`, `tile_chapter`, `tile_wind_force`, `tile_discovered` |
| `wind_token` | `token_force` (1-6), `token_used` |
| `dice_roll` | Type, valeur, contexte |

Plus `global_var` pour les blobs JSON d'etat transitoire.

### Convention de location des cartes

- `deck` / `hand_PLAYER` / `horde_PLAYER_POS` (POS = traceur/fer1/fer2/pack1-3/traine1-2)
- `tile_Q_R_chC` -- carte abandonnee sur une tuile (pas de defausse commune)

## Options de jeu

| Option | Valeurs |
|--------|---------|
| Mode | Chapitre unique / Campagne |
| Chapitre de depart | 1 / 2 / 3 / 4 |
| Difficulte | Facile / Normal / Difficile / Extreme |

## Tests

```bash
# Depuis bga-windwalkers/
composer install
./vendor/bin/phpunit
```

- `tests/DiceMatchingTest.php` -- ~15 tests sur `countFaceOccurrences()` et `matchAndConsumeDice()`
- `tests/LocalGameTest.php` -- Script standalone (pas PHPUnit) testant 3 scenarios de confrontation
- `tests/bootstrap.php` -- Autoload + mocks BGA

Couverture tres limitee. Pas de tests sur les pouvoirs, le draft, ou le scoring.

### Piege: composer segfaute sur HTTP/3

Toute commande Composer qui accede au reseau (`install`, `update`,
`audit`, `diagnose`) meurt en SIGSEGV apres `Loading composer
repositories`, sans message d'erreur. Ce n'est ni le reseau ni le
projet: Composer 2.9 force `CURLOPT_HTTP_VERSION_3` sur tout HTTPS des
que libcurl annonce HTTP/3, et le QUIC de la libcurl Homebrew
(ngtcp2 + OpenSSL) plante dans `cf_ngtcp2_connect`. Backtrace dans
`~/Library/Logs/DiagnosticReports/php-*.ips`.

Contournement -- desactiver le downloader curl, Composer bascule sur
les streams PHP:

```bash
php -d disable_functions=curl_multi_exec $(which composer) <commande>
```

Plus lent (Composer le signale), mais fonctionnel. Les commandes hors
reseau (`./vendor/bin/phpunit`) ne sont pas concernees.

## Lint JavaScript

```bash
# Depuis bga-windwalkers/
pnpm install
pnpm lint       # eslint .
pnpm lint:fix
```

`eslint.config.js` declare les globales du framework BGA, qui ne sont pas
des globales navigateur: `dojo`, `define`, `declare`, `ebg`, `bgagame`,
`gameui`, `g_gamethemeurl`, `_`/`__` (traduction) et **`$`, qui est
l'alias BGA de `document.getElementById`, pas jQuery**.

Etat: 0 erreur, 28 avertissements. Les avertissements sont des
redeclarations de `var` dans des branches mutuellement exclusives
(inoffensif avec le hoisting) et des variables locales inutilisees:
`no-redeclare` et `no-useless-assignment` sont volontairement en `warn`
pour que les vraies erreurs restent visibles. Les regles de style ne sont
pas activees, le diff resterait inexploitable sur 7600 lignes.

L'outillage n'est pas deploye sur BGA: `scripts/deploy-bga-sftp.sh`
exclut `node_modules` et les dotfiles.

**Piege connu:** ce fichier unique definit tous les modules et la classe
principale dans des objets litteraux geants. Une cle dupliquee y est
silencieuse -- la seconde definition ecrase la premiere sans erreur.
Deux cas ont ete trouves et corriges (`makeChallengeDiceSelectable`,
`sortDiceInContainer`); `no-dupe-keys` garde desormais ce cas en erreur.

## Conventions

- Nommage des actions serveur: `act<ActionName>` (ex: `actRollDice`, `actUsePower`, `actBatchActions`)
- Nommage des etats: `st<StateName>` (ex: `stRevealWind`, `stApplyTileEffect`)
- Arguments d'etats: `arg<StateName>` (ex: `argConfrontation`)
- Notifications: `notif_<eventName>` cote JS
- Les pouvoirs sont dispatches par `power_code` dans `WW_Confrontation.php`
- Beaucoup de personnages ont `is_available: false` (pouvoirs pas encore implementes)

## Points d'attention

- **WW_Confrontation.php** est le fichier le plus complexe (3269 lignes). Chaque pouvoir est un cas specifique.
- Les cartes abandonnees restent sur les tuiles (`tile_Q_R_chC`), pas dans une defausse commune.
- `chapters.inc.php` contient les grilles en PHP arrays (pas de `file_get_contents` autorise sur BGA).
- Le JS utilise un pattern de modules IIFE dans un seul fichier -- pas de bundler.

## Fichiers d'assets

Voir `img/README.md` pour les specs des sprite sheets:
- `img/cards/` -- sprites personnages
- `img/helpers/` -- icones (des, vent, moral, actions)
- `img/metadata/` -- metadata des cartes
- `img/tiles/` -- sprites tuiles hex
