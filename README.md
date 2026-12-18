# Project 065 V1.1

Free PokeMMO companion with an offline Pokédex, build and move search, team planning, an item Wiki, calculators, timers, and a guided tour in English and Spanish.

[Download for Windows](https://github.com/tntkachingg/Project-065/releases/latest/download/Project065-Portable.zip) · [Browser edition](https://github.com/tntkachingg/Project-065/releases/latest/download/Project065.html) · [Changelog](CHANGELOG.md)

## Start here

Extract the ZIP before you run **Project065.exe**. In the full Windows package, keep **Project065.html** beside the EXE. The portable version has its own embedded copy. The launcher opens Edge or your default browser on your computer. It requires Windows 10 or 11 with .NET Framework 4.8. Both executables are unsigned.

Press **Ctrl + K** and enter **065** to find Alakazam. Select a move to check how to learn it. Use **Back** at the top left to return to the previous page with your filters intact.

## Features

- **Pokédex and builds** — Browse 667 species and forms, compare moves, and check evolution, training and encounter routes.
- **Pokémon finder** — Combine moves, types, abilities, regions and six base stats. Try `Grass, Fighting, Spore, Atk >= 100`.
- **Team planner** — Pick up to six teammates and find resistances to shared weaknesses.
- **Wiki and field guide** — Search 2,214 item records, save notes and check recorded sources.
- **Calculators and timers** — Estimate odds, costs and EVs. Set reminders with optional desktop alerts.
- **Personalization** — Choose English or Spanish, switch among 24 themes and back up local settings.

New users see a five-step tutorial. **Skip** or **Esc** closes it. Use **Tutorial** beside the language switch to replay it. **Ignore all help prompts** hides automatic help and tips without changing timer preferences.

## Updates

**Coming from V1.0?** Download V1.1 once. Earlier copies cannot display update alerts. Export your backup in Settings before moving to a new browser or file location.

Select **Check for updates** in the sidebar or Settings. When a new stable release is available, choose an option in the app.

- **Windows** — Choose **Install update and reload** to update the companion and its offline data. Save any unfinished work first. Project 065 checks the release and its SHA-256 hash, stores the update under `%LOCALAPPDATA%\Project065\updates` and reloads the app. The original EXE stays in place. For new Windows launcher or WikiLens binaries, choose a Windows ZIP and extract it to a new folder.
- **Browser edition** — Choose **Download updated HTML** and open the new file. You can restore your backup in Settings if the new file opens without your saved data.

By default, the app checks GitHub after the first tutorial and daily while open. An in-app banner appears only for a newer stable version. Dismiss it for that version or turn off automatic checks under **Settings → Updates**. Manual checks stay available. Desktop timer alerts have their own switch.

## What is WikiLens?

**WikiLens.exe** is an optional Windows tool that reads a name from a small area of your screen. Find it in **Optional** in the portable ZIP or beside the launcher in the full ZIP. It works independently of PokeMMO.

1. Open WikiLens and choose **Select visible name**.
2. Click the middle of an item or Pokémon name, or drag a box around the text. Press **Esc** to cancel.
3. Check and correct the result. Choose **Copy** to paste it into Project 065, or **Search public wiki** to look it up online.

Windows recognizes text locally using optical character recognition (OCR). WikiLens only captures the area you select and keeps no screenshot history. The public search sends the displayed text to the wiki. You can type the name if Windows cannot read it. WikiLens cannot identify a Pokémon from its picture alone.

## Data and privacy

Teams, notes and preferences are stored in the current browser profile. Export a backup in Settings before moving to another device or profile. Desktop notifications start off and require permission. Keep the window open for timers.

The reference data is a snapshot. Check current availability in game. A move listed for a prior evolution describes a learning route, not a guaranteed wild encounter. Some game data and guides remain in English. Update checks, external articles and fresh Alphapedia reports use the internet. The core guide works offline.

Read the [user guide and credits](https://github.com/tntkachingg/Project-065/blob/V1.1/Start-here.md) or [feature coverage](https://github.com/tntkachingg/Project-065/blob/V1.1/Feature-status.md) for data sources and limitations. This free fan project is independent of PokeMMO and the Pokémon rights holders. Third-party names, illustrations and trademarks belong to their respective owners.

## Build from source

Use the repository or the **source** folder of the full Windows package.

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
