# Realms of the Forgotten

A browser based, top-down 2D fantasy RPG. The game is a static site: it uses Canvas 2D, Web Audio, and local browser storage, with no paid server or external game asset downloads.

## Play locally

From the repository root, run:

```powershell
python serve.py --port 8000
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Keep the server running while you play. On macOS or Linux, `./run.sh` starts the same server.

## Controls

- **WASD:** move
- **Mouse:** aim attacks and spells at the cursor
- **Mouse wheel:** zoom toward the hero
- **Space:** jump
- **Shift:** sprint
- **Left click:** attack
- **Right click:** block
- **Q:** quick backstep, or dodge in the direction of a held movement key
- **E:** interact
- **1–5:** class abilities
- **R:** lock onto a nearby foe
- **I / M / J / K:** inventory, map, journal, skills
- **Skill points:** earn them by leveling up and completing quests. Open **K** to learn powers, raise permanent upgrades to rank 3, and unlock hotbar keys 6–0 after the starting keys 1–5.
- **After the story:** take repeatable patrols from the side quest journal, or switch campaigns with the same character. Story progress is saved separately for each campaign.
- **Esc:** pause

Controls can be rebound in Settings. Phones get touch controls automatically. The game supports Hebrew and English. Saves are stored locally in five slots, with JSON import and export.

## Game content

Choose from three campaigns, spanning seven regions, with optional requests, class powers, shops, crafting, loot, achievements, and boss encounters. Progression, dialogue choices, and endings are saved with the character.

The world is drawn from original procedural 2D art. Regions have their own palettes, ground patterns, landmarks, ambient effects, time of day, and weather. The game can be published as a static site on GitHub Pages.

## Tests

The Playwright end-to-end suite covers the title and language switch, character creation, the first dialogue quest, inventory and journal panels, save reload, and browser console errors.

```powershell
uv sync
uv run playwright install chromium
uv run pytest
```

The tests start the static server on a free local port. Screenshot artifacts are written to `test-results/shots/`.

## Publish

The GitHub Actions workflow in `.github/workflows/pages.yml` runs the browser suite and deploys the contents of `web/` to GitHub Pages on pushes to `main`. Set the repository's Pages source to **GitHub Actions** once in repository settings.

The public address is [neptun2014.github.io/rpg-game](https://neptun2014.github.io/rpg-game/). Saves from a different site address can be carried over by exporting them there and importing them at the new address.

## Project layout

```text
web/index.html          game screens and startup
web/main.js             input, save slots, and app wiring
web/game/content.js     quests, jobs, spells, NPCs, and enemies
web/game/game.js        movement, combat, AI, quests, and progression
web/game/world.js       deterministic region layouts and scenery
web/game/renderer.js    Canvas 2D renderer and procedural sprites
web/game/ui.js          bilingual menus, HUD, journal, map, and inventory
serve.py                local static server with module MIME types
tests/test_e2e.py       Playwright browser checks
```
