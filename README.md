<p align="center">
  <img src="docs/images/logo.png" alt="Gerda the giraffe wearing a red hero cape, her long neck reaching out of the picture frame, next to three pandas and a rainbow" width="820">
</p>

<p align="center">
  <strong>A small jump'n'run about a giraffe who doesn't fit in, and why that is perfectly fine.</strong>
</p>

<p align="center">
  <a href="https://tscholze.github.io/js-web-gerda-game/"><strong>▶ Play Gerda in your browser</strong></a>
  &nbsp;·&nbsp;
  <a href="https://tscholze.github.io/js-web-gerda-game/?lang=de">Auf Deutsch spielen</a>
</p>

<p align="center">
  <a href="https://github.com/tscholze/js-web-gerda-game/actions/workflows/pages.yml"><img src="https://github.com/tscholze/js-web-gerda-game/actions/workflows/pages.yml/badge.svg" alt="Deployment status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license"></a>
  <a href="https://github.com/tscholze/js-web-gerda-game/releases/latest"><img src="https://img.shields.io/github/v/release/tscholze/js-web-gerda-game" alt="Latest release"></a>
</p>

## What this game is about

Gerda is a game about **handicap awareness**.

Gerda is the only giraffe in a village full of pandas. Her long neck gets in the way, she bumps into things, and the others laugh at her. Her knees tremble when she is nervous. Then the pandas are taken away, and the way to them leads through a river that is too deep for everyone else. Everyone except Gerda.

She does not have to be "fixed" to become the hero of this story, and she does not have to be a hero to deserve friends. The pandas learn that part, too.

> **Everybody is awesome, just the way they are.**
> Nobody is worth less because of a disability or a limitation. Not in Panda Village, and not anywhere else.

## Screenshots

| | |
|---|---|
| ![Gerda wades through a deep river while a panda child waves from the bank](docs/images/story-river.png) | ![Gerda under water in a level, only her head is above the surface](docs/images/level-river.png) |
| ![World map with the bamboo land, the desert and the Foggy Mountains](docs/images/world-map.png) | ![Gerda talks to Count Grumble the elephant in his castle](docs/images/story-castle.png) |

## How to play

Open the [online version](https://tscholze.github.io/js-web-gerda-game/), or clone the repository and double-click `index.html`. There is nothing to install or build, and no server is needed. You need a keyboard. A ready-to-play ZIP file is attached to every [release](https://github.com/tscholze/js-web-gerda-game/releases).

**Languages:** The game is in English and German. Press L in the main menu or use *Options → Language* to switch, or open the game with [`?lang=de`](https://tscholze.github.io/js-web-gerda-game/?lang=de). Your choice in the game is remembered.

| Key | Action |
|---|---|
| ← → or A D | Walk |
| Shift or K | Run |
| Space, ↑ or W | Jump, hold to glide once you have the cape |
| ↑ ↓ on vines | Climb (only with a long neck) |
| X or J | Spit a rainbow |
| P or Esc | Pause |
| M | Sound on and off |
| L | Switch the language (main menu) |
| Enter | Confirm |

- **Cherries** make Gerda's neck longer: she can wade through deep water, reach high fruit and climb vines.
- **Bananas** make it shorter: she fits through low tunnels.
- **Free the pandas.** Four of the six in an area open the way to its boss.

There are three areas with six levels and three bosses. There is no time limit and no blood, and the game can read its story aloud (see *Options*). Your progress is stored only in your own browser.

## The story behind it

Gerda was born in the early 2010s. During my studies, some good friends and I came up with her as a concept for a "Game Development" lecture. It was a stack of slides with a story, a world and a few sketches, and back then none of us ever thought about actually building it.

More than a decade later, she finally gets to jump.

## Development

Plain HTML, CSS and JavaScript on a 2D canvas. There are no dependencies, no build step, and no image or audio files in the game: all graphics are drawn and all sounds are generated in code.

| Path | Content |
|---|---|
| `js/core.js` | Constants, keyboard, save game, progress |
| `js/i18n.js`, `js/lang/` | Language switching, all texts in English and German |
| `js/audio.js` | Sounds, melodies, reading aloud |
| `js/art.js` | Characters and items |
| `js/scenery.js` | Backgrounds, tiles, water, world map |
| `js/levels.js` | Levels as text maps |
| `js/story.js` | Story scenes |
| `js/player.js` | Gerda's movement |
| `js/entities.js`, `js/bosses.js` | Enemies, items, bosses |
| `js/world.js` | Game rules, camera, HUD |
| `js/screens.js`, `js/game.js` | Menus, map, scenes, main loop |
| `docs/KONZEPT.md` | Game concept (German) |

**Changing levels:** The levels in `js/levels.js` are text maps, the characters are explained at the top of the file. After a change, open `tests/index.html` in your browser. It checks the game rules and whether every goal and every panda can be reached, which takes about half a minute.

**Adding or changing texts:** All visible texts are in `js/lang/en.js` and `js/lang/de.js`. Both files have the same structure, and the tests check that nothing is missing.

**Testing later levels:** `index.html?debug` unlocks all levels on the map.

**Deployment:** Every push to `main` publishes the game to GitHub Pages using [this workflow](.github/workflows/pages.yml). Every version tag such as `v0.2` creates a release with the matching section of the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE)
