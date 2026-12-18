# Project 065 V1.0

Free PokeMMO companion with an offline Pokédex, build and move search, team planning, an item Wiki, calculators, timers, and a guided tour in English and Spanish.

## Get started

Extract **Project065-Portable.zip** from Releases and open **Project065.exe**. It contains the app and reference data. The optional folder includes WikiLens and an experimental item label pack. Nothing needs to be installed in PokeMMO.

The Windows build uses .NET Framework 4.8 and opens Edge or your default browser on this computer. The executable is unsigned. You can also open **Project065.html** in a recent Chrome or Edge browser.

## Features

- **Pokédex and builds** — Browse 667 species and forms, compare moves, and check evolution, training and encounter routes.
- **Pokémon finder** — Combine moves, types, abilities, regions and six base stats. Try `Grass, Fighting, Spore, Atk >= 100`.
- **Team planner** — Pick up to six teammates and find resistances to shared weaknesses.
- **Wiki and field guide** — Search 2,214 item records, save notes and check recorded sources.
- **Calculators and timers** — Estimate odds, costs and EVs. Set reminders with optional desktop alerts.
- **Personalization** — Choose English or Spanish, switch among 24 themes and back up local settings.

New users see a five-step tutorial. **Skip** or **Esc** closes it. Use **Tutorial** beside the language switch to replay it. **Ignore all help prompts** hides automatic help and tips without changing timer preferences.

## Data and privacy

Teams, notes and preferences are stored in the current browser profile. Export a backup in Settings before moving to another device or profile. Desktop notifications start off and require permission. Keep the window open for timers.

The reference data is a snapshot. Check current availability in game. A move listed for a prior evolution describes a learning route, not a guaranteed wild encounter. Some game data and guides remain in English. External articles and fresh Alphapedia reports require internet access.

Read the [user guide and credits](Start-here.md) or [feature coverage](Feature-status.md) for data sources and limitations. This free fan project is independent of PokeMMO and the Pokémon rights holders. Third-party names, illustrations and trademarks belong to their respective owners.

## Build from source

Run these commands in the source folder with Python 3.11 or newer and Node.js 24. No package downloads are needed.

```sh
python build.py
node checks.cjs
```

Open `dist/Project065.html` to use the app. On 64-bit Windows 10 or 11 with .NET Framework 4.8, Windows Runtime metadata and an installed OCR language, build and verify both Windows packages with one command.

```sh
python Build-Windows.py
```

The build writes both ZIPs to `dist/`. It checks the embedded page, synthetic OCR, bundled icons, starter labels and portable launch from an empty folder.
