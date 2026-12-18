# PokePulse V1.2.1

Free PokeMMO companion with an offline Pokédex, build and move search, team planning, an item Wiki, calculators, timers, and a guided tour in English and Spanish.

[Portable Windows ZIP](https://github.com/tntkachingg/PokePulse/releases/latest/download/PokePulse-Portable.zip) · [Full Windows ZIP](https://github.com/tntkachingg/PokePulse/releases/latest/download/PokePulse-Windows.zip) · [Browser edition](https://github.com/tntkachingg/PokePulse/releases/latest/download/PokePulse.html) · [Changelog](CHANGELOG.md)

## Start here

Extract the ZIP before you run **PokePulse.exe**. In the full Windows package, keep **PokePulse.html** beside the EXE. The portable version has its own embedded copy. The launcher opens Edge or your default browser on your computer. It requires Windows 10 or 11 with .NET Framework 4.8. Both executables are unsigned.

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

PokePulse reopens the last section on this device. Pokémon pages also remember the species, tab and build. To start on the default page each time, turn off **Settings → On startup → Reopen my last page**. Save any unfinished edits before closing.

## Grade a Pokémon

Open **Pokémon builds → EV & IV grades**, select a build and enter your values. Either side works on its own.

- **EV grade** measures progress toward the selected spread. Each stat earns points up to its target. Extra EVs in another stat cannot make up a shortfall. Enter whole values from 0 to 252 with a maximum of 510 across the six stats. **Save EV** updates the training log for that species.
- **IV grade** scores how close each included IV is to its goal. Choose 31, choose 0 for a deliberately low stat, or select **Skip**. A perfect match earns 31 points per included stat. Each point away costs one. **Save IV** remembers the IVs and goals for that species.

An exact match earns **S**. The other grades start at 90% for A, 80% for B, 70% for C and 60% for D. Below 60% earns F. The grades measure your chosen targets. They do not predict battle outcomes. Backups include saved values and goals.

## Discord Rich Presence for Windows

Open the Discord desktop app, sign in, launch **PokePulse.exe** and turn on **Settings → Discord Rich Presence → Show PokePulse on Discord**. Sharing starts off. Once enabled, it resumes each time you open PokePulse on this device. Your Discord activity privacy settings determine who can see it.

Discord receives the PokePulse identity, the icon of N from Pokémon Black and White, the current section and elapsed time. No searches, Pokémon names, team members, EVs, IVs or notes are included. Turn the switch off or close all PokePulse windows to stop sharing. Rich Presence requires the Windows launcher. Discord loads the icon from the public PokePulse repository.

## Updates

**Moving from V1.2 or earlier**

The updater in V1.2 and earlier cannot follow the repository rename. Download **PokePulse-Portable.zip** or **PokePulse-Windows.zip** once from the new repository. Export a backup in Settings, close the old app windows and allow up to five minutes for the old launcher to exit. Extract the ZIP to a writable folder and run **PokePulse.exe** from that folder. Use the same Windows account and browser profile to pick up where you left off. Update any shortcut you use to open the new EXE.

**Windows updates from V1.2.1 onward**

With update alerts on, PokePulse checks for stable GitHub releases at every launch and daily while open. On your first launch, the check runs after you finish or dismiss the tutorial. When a newer release is available, the Furret notice above **Check for updates** stays visible until the update is installed.

When alerts and automatic installation are on, PokePulse downloads the ZIP for your Windows edition, verifies the release and SHA-256 digest and applies the update. The launcher restarts in the background. Save any unfinished work before selecting **Reload now**, or use the new page next time you open the app.

- The portable edition replaces its EXE. The full Windows edition also replaces its HTML and bundled data. WikiLens and the label pack are updated in their original locations only if installed and changed.
- The updater leaves your backups, other files, source folder, custom mods and game installation alone. It keeps the same browser storage address for teams, notes, EVs, IVs, timers, preferences and the last page.
- For manual installation, switch off automatic installation under **Settings → Updates**. **Check for updates** remains available even if you disable alerts.
- If Windows blocks a replacement, close WikiLens and check that the folder is writable. The installer attempts to roll back any files it already changed. Try again using **Check for updates**.

**Browser edition**

Export a local backup in Settings before moving to **PokePulse.html** or changing its path or browser profile. Download and open the new HTML, then restore the backup in Settings to bring over your saved data. Browser updates use manual downloads.

## What is WikiLens?

**WikiLens.exe** is an optional Windows tool that reads a name from a small area of your screen. Find it in **Optional** in the portable ZIP or beside the launcher in the full ZIP. It works independently of PokeMMO.

1. Open WikiLens and choose **Select visible name**.
2. Click the middle of an item or Pokémon name, or drag a box around the text. Press **Esc** to cancel.
3. Check and correct the result. Choose **Copy** to paste it into PokePulse, or **Search public wiki** to look it up online.

Windows recognizes text locally using optical character recognition (OCR). WikiLens only captures the area you select and keeps no screenshot history. The public search sends the displayed text to the wiki. You can type the name if Windows cannot read it. WikiLens cannot identify a Pokémon from its picture alone.

## Data and privacy

Teams, notes and preferences are stored in the current browser profile. Export a backup in Settings before moving to another device or profile. Desktop notifications start off and require permission. Keep the window open for timers.

The reference data is a snapshot. Check current availability in game. A move listed for a prior evolution describes a learning route, not a guaranteed wild encounter. Some game data and guides remain in English. Update checks, external articles and fresh Alphapedia reports use the internet. The core guide works offline.

The app icon uses [Ken Sugimori’s artwork of N from Pokémon Black and White](https://archives.bulbagarden.net/wiki/File:Black_White_N.png). This free fan project is independent of PokeMMO and the Pokémon rights holders. Third-party names, illustrations and trademarks belong to their respective owners. See the [user guide and credits](Start-here.md) and [feature coverage](Feature-status.md) for data sources and limitations.

## Build from source

Use the repository or the **source** folder of the full Windows package.

Run these commands in the source folder with Python 3.11 or newer and Node.js 24. No package downloads are needed.

```sh
python build.py
node checks.cjs
```

Open `dist/PokePulse.html` to use the app. On 64-bit Windows 10 or 11 with .NET Framework 4.8, Windows Runtime metadata and an installed OCR language, build and verify both Windows packages with one command.

```sh
python Build-Windows.py
```

The build writes both ZIPs to `dist/`. It tests complete and partial installation updates, failed updates, rollback, launcher restart, grading rules, page restore, simulated Discord desktop connection, embedded page, synthetic OCR, bundled icons, starter labels and portable launch from an empty folder.
