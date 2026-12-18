# Project 065 V1.2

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

## Pick up where you left off

Project 065 reopens the last section on this device. Pokémon pages also remember the species, tab and build. To start on the default page each time, turn off **Settings → On startup → Reopen my last page**. Save any unfinished edits before closing.

## Grade a Pokémon

Open **Pokémon builds → EV & IV grades**, select a build and enter your values. Either side works on its own.

- **EV grade** measures progress toward the selected spread. Each stat earns points up to its target. Extra EVs in another stat cannot make up a shortfall. Enter whole values from 0 to 252 with a maximum of 510 across the six stats. **Save EV** updates the training log for that species.
- **IV grade** scores how close each included IV is to its goal. Choose 31, choose 0 for a deliberately low stat, or select **Skip**. A perfect match earns 31 points per included stat. Each point away costs one. **Save IV** remembers the IVs and goals for that species.

An exact match earns **S**. The other grades start at 90% for A, 80% for B, 70% for C and 60% for D. Below 60% earns F. The grades measure your chosen targets. They do not predict battle outcomes. Backups include saved values and goals.

## Discord Rich Presence for Windows

Open the Discord desktop app, sign in, launch **Project065.exe** and turn on **Settings → Discord Rich Presence → Show Project 065 on Discord**. Sharing starts off. Once enabled, it resumes each time you open Project 065 on this device. Your Discord activity privacy settings determine who can see it.

Discord receives the Project 065 identity, the Mega Alakazam icon, the current section and elapsed time. No searches, Pokémon names, team members, EVs, IVs or notes are included. Turn the switch off or close all Project 065 windows to stop sharing. The standalone HTML edition and older launchers cannot publish activity. No Discord token or bot setup is needed. Discord loads the image from the public Project 065 repository.

## Updates

**Upgrading to V1.2?** Download a Windows ZIP once for Discord support. The in-app data update leaves the old launcher in place. Export your backup in Settings before moving to a new browser or file location.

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

Read the [user guide and credits](https://github.com/tntkachingg/Project-065/blob/V1.2/Start-here.md) or [feature coverage](https://github.com/tntkachingg/Project-065/blob/V1.2/Feature-status.md) for data sources and limitations. This free fan project is independent of PokeMMO and the Pokémon rights holders. Third-party names, illustrations and trademarks belong to their respective owners.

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

The build writes both ZIPs to `dist/`. It checks the grading rules, page restore, simulated Discord desktop connection, embedded page, synthetic OCR, bundled icons, starter labels and portable launch from an empty folder.
