# CLAUDE.md

Gerda is a small 2D jump'n'run for the browser about a giraffe whose long neck makes her different. Its message is handicap awareness: nobody is worth less because of a limitation.

## Ground rules

- **No dependencies, no build step.** Plain HTML, CSS and JavaScript. The game must run by double-clicking `index.html` (`file://`), so use classic `<script>` files: no ES modules, no `fetch`, no external URLs.
- **No image or audio files in the game.** Graphics are canvas paths, sounds are WebAudio. Only `docs/images/` holds pictures, for the README.
- **No third-party brands.** Names, characters, shapes and melodies must be original.
- **Languages:** the game is in English (default) and German. Never put visible text into the game code: add it to both `js/lang/en.js` and `js/lang/de.js` and read it with `G.tr(key)` or `G.texts()`. Code comments and `docs/KONZEPT.md` are German, with real umlauts. `README.md`, `CHANGELOG.md` and this file are English.
- **Tone:** friendly and encouraging. Never joke at the expense of a limitation, and do not present Gerda's neck as something to be cured. No blood, no time limit.

## Running and testing

- Play: open `index.html`. `index.html?debug` unlocks all levels, `index.html?lang=de` starts in German.
- Test: open `tests/index.html` and wait about 30 seconds for "Alles in Ordnung." It runs the rule tests (`tests/rules.js`) and a solver (`tests/solver.js`) that proves with the real physics that every goal and panda is reachable. Run it after every change to levels, physics or rules.
- `tests/bot.js` plays levels including enemies. In the console of the test page: `Gerda.bot(1)` (index into `Gerda.STAGES`).
- There is no Node tooling. For visual changes, look at the result in a browser.

## Architecture

Everything hangs on the global `window.Gerda` (`G` inside each file). The script order in `index.html` matters, and `tests/index.html` repeats it: add new files to both.

| File | Responsibility |
|---|---|
| `js/core.js` | Constants, keyboard, save game, progress |
| `js/i18n.js` | Language selection, `G.tr`, page title and labels |
| `js/lang/en.js`, `js/lang/de.js` | All visible texts, same structure in both files |
| `js/audio.js` | Sounds, melodies, reading aloud |
| `js/art.js` | Characters and items; origin is the middle of the feet, facing right |
| `js/scenery.js` | Backgrounds, tiles, water, world map |
| `js/levels.js` | Stages as ASCII maps, legend at the top of the file; names and tips come from `js/lang/` |
| `js/story.js` | Story scenes (who stands where); the texts are in `js/lang/` in the same order |
| `js/player.js` | Gerda's physics |
| `js/entities.js`, `js/bosses.js` | Enemies, items, projectiles, bosses |
| `js/world.js` | Game rules, camera, HUD |
| `js/screens.js`, `js/game.js` | Menus, map, scenes, main loop |

- The logical size is 960×540, tiles are 40 px, a level is 14 rows high.
- The game logic runs in fixed 60 Hz steps, separate from drawing. Keep `draw` free of game logic. Setting `manual: true` on `window.Gerda` before loading stops the main loop for tests.
- The neck has 5 levels and is the real collision height. It decides about tunnels, deep water and climbing.
- Progress is in `localStorage` (`gerda.spielstand.v1`, `gerda.optionen.v1`). Missing or broken data must lead to a new game, never to a crash.

## Design decisions to keep

- Nobody can get stuck: cherries, bananas and rainbows grow back.
- A few pandas need abilities from later areas, but four of six per area are always reachable right away.
- No water lilies in levels, because they look like platforms. Background fish stay pale so they are not mistaken for enemies.
- Speech bubbles sit right above the speaker and do not cover other characters.

## Deployment

Every push to `main` publishes `index.html`, `css/` and `js/` to GitHub Pages (`.github/workflows/pages.yml`). If the game needs another top-level folder, add it to the "Collect game files" step, and to the "Pack game" step in `.github/workflows/release.yml`.

## Releases

Add a section `## [x.y] - date` to `CHANGELOG.md`, commit, then push an annotated tag `vx.y`. The release workflow creates the GitHub release from that section and attaches a ZIP file. It fails if the section is missing.
