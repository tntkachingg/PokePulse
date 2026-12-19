# PokePulse V2.1

Free PokeMMO companion with an offline Pokédex, build and move search, team planning, an item Wiki, calculators, timers, and a guided tour in English and Spanish.

[Portable Windows ZIP](https://github.com/tntkachingg/PokePulse/releases/latest/download/PokePulse-Portable.zip) · [Full Windows ZIP](https://github.com/tntkachingg/PokePulse/releases/latest/download/PokePulse-Windows.zip) · [Browser edition](https://github.com/tntkachingg/PokePulse/releases/latest/download/PokePulse.html) · [Changelog](CHANGELOG.md)

Extract the ZIP and open **PokePulse.exe**. If you're upgrading, export a backup in **Settings** first. Keep using the same browser profile.

## Customize the sidebar

Select **Trainer**, **Explore**, **Workshops**, **Resources** or **Toolkit** to hide or show its links. You can also focus a heading with Tab and press Enter or Space. Each character remembers your choices. Closing a section keeps your current page open and highlights its heading. **Settings** and **Check for updates** stay available even with all five sections closed.

## Explore PokePulse

- **Dashboard** lets you reorder or hide cards, set daily goals and log your sessions. Use **Ctrl + K** to search. Configure Alt + number shortcuts in Settings. The compact overlay uses picture-in-picture where supported and a separate window elsewhere.
- **Journey** starts from **Plan route** on a location. Choose a starting point, check milestones and follow the suggested connections. The five maps are schematic. They cover known travel corridors, so some trips still need manual planning. Confirm arrival after a ferry crossing.
- **ShinyLens** counts single encounters, hordes of three or five and mixed hordes. Check the species count and use Undo after mistakes. Track remaining PP, berry cost and charm time. Odds summarize the encounters recorded so far. No encounter count guarantees a shiny.
- **BoxLens** reviews pasted party details, IVs and EVs. Check the proposed team before confirming it. Look up move sources, including prior evolutions, plan EV training and estimate team costs.
- **BreedingLens** plans supported same-line pairings using up to six owned breeders. Check gender, nature, braces, egg moves, ability inheritance and your own prices before spending money.
- **MarketLens** uses your price entries to track asking prices, inventory, profit, cooldowns and estimated farming returns. Listings can change before a sale.
- **BattleLens** adds strategy guidance, battle review and configurable PvE estimates. Check the assumptions before choosing a move. Boss-specific mechanics can change the outcome.

## Use PulseVision

Paste text in any edition to try the reading tools. In the Windows launcher, choose a mode, calibrate the crop and pick a 1, 2, 4 or 8 second interval. Only one capture mode runs at a time. Screen reading is optional and starts off. The reader operates on the verified game window and sends no inputs to the game.

For automatic encounter counting, two matching readings count once. Two blank readings let the same encounter text count again. Missed frames or changes in text can lead to missed or duplicate counts. The possible shiny alert reads text, not sprite colors. Always check the game yourself. Windows OCR was tested on synthetic examples. Live results depend on the game layout, language and window size. Check the [game rules](https://support.pokemmo.com/knowledgebase/article/penalty-policy) and [macro FAQ](https://support.pokemmo.com/knowledgebase/article/macroing-faq) before using live assistance.

## Keep your progress

**Settings** lets you keep separate characters in the same browser. Your existing data stays with the original profile. Up to five recent automatic snapshots are kept locally for the active profile. Export a separate backup for each character before clearing browser data or changing devices. Battle history, temporary OCR drafts, custom sounds and Windows permissions are separate from these exports. You can choose a local WAV, OGG or MP3 alert up to 2 MB and play up to five seconds. Use the Discord privacy option to hide your current section.

## Find a location

Open **Locations** under Resources or use **Ctrl + K**. Search by town, landmark or route number. Include a region to distinguish places with the same name, such as **Kanto Route 1** and **Unova Route 1**. In Spanish, **Ruta 1** also works. The location directory has 445 places in five regions.

- Choose a nearby landmark to continue exploring. Nearby places help with orientation. They do not guarantee a direct path or that your character can access it yet.
- Switch between **Pokémon** and **Items** to see encounter conditions or item sources. Filter the records by name or method. Select an item to see its Wiki sources at that location and choose **All sources** for other regions.
- The Wiki shows region, nearby landmarks and original item details such as floor, cost and pickup instructions. Region-wide shops, general events and other sources without a known site stay general. See the regional geography files for references and **Wiki → Sources** for the bundled item and encounter data.

## Start with PokeMMO on Windows

Open **Settings → Start with PokeMMO**. This is off by default. When enabled, the launcher watches for one verified PokeMMO game window and starts at sign-in for your Windows account. It can open BattleLens automatically and skips duplicate launches by default. The watcher checks window and process identity locally without capturing the screen. BattleLens reading still requires **Start tracking**.

The optional minimize and close settings require Microsoft Edge. They apply only to the window PokePulse opens for the game. Save edits before leaving. Turn automatic launch off in the same folder before moving or deleting the EXE. An in-place update keeps that path. The setting is separate from browser backups. The standalone HTML edition has no Windows startup controls.

[Read the release notes](CHANGELOG.md).

## Find a teammate

Select a member in **Team planner → Find a teammate**. The offline snapshot covers 141 species or forms and lists up to six partners per entry from [PokeMMO StratDex](https://mmoshowdown.com/dex/tiers/), retrieved December 18, 2026. Each percentage describes how often that partner appeared alongside the selected Pokémon in the displayed PokeMMO Showdown tier. Sample sizes vary. Use the source links to check current data. A pairing does not guarantee a win or establish eligibility for another tier. The local type recommendations also work for Pokémon outside the snapshot.

## Try BattleLens

Open **BattleLens** directly below **Team planner**. Its own 15-part English and Spanish tutorial opens on first use unless you chose **Ignore all help prompts**. Replay it, skip it or jump to a topic at any time. **Load practice battle** creates a local matchup without reading the game.

- **Live battle** tracks both parties, switches, HP, moves, PP ranges, status, boosts and field effects. Use **Edit**, **Next turn**, **Undo** or **Paste battle text** to correct missed information. Select PvE in **New battle** for wild encounter warnings and catch estimates. The catch rate is a manual input.
- **ThreatLens** ranks opponents by urgency. The alert in **Live battle** highlights the opponent whose strongest modeled hits would remove the greatest average share of your remaining team’s HP. It shows the most exposed teammate and a response when possible. Select either move to check the damage. A switch candidate can withstand the modeled entry damage and hits before acting. A free switch avoids taking a hit on entry. Check for unrevealed moves, items and abilities.
- **Damage** compares rolls, priority, Speed and KO chances for landed moves. It also shows the current opponent stat ranges and offers **Reset estimates**. In **Infer EVs and IVs**, enter exact HP losses from comparable hits and choose **Find possible stats**. For supported moves, **Use for this battle** applies the observation to the opponent estimate.
- **Simulator** copies live data for independent changes. **History** saves up to 50 summaries on this device only when you choose **Finish & save**. Unsaved battles and simulations end when you close the page. History and capture calibration are separate from Settings backups.
- **Settings** calibrates the battle-log region and optional printed HP percentages. Select the game text language and install its Windows OCR language pack. Open one visible game window and use **Start tracking** in the Windows launcher. The capture stays active while browsing other app sections. Use **Stop tracking** to end it. **Pop out** opens a read-only companion window.

Unknown opponents start with 0 EVs and 0 IVs in all six stats and a neutral nature. BattleLens respects your team's data, suggested sets you choose and the values you enter in **Edit**. Keep the estimate box checked when entering a guess.

In singles, BattleLens updates the possible opponent stats when a known direct move matches an observed HP drop. Hits you deal help estimate HP and Defense or Special Defense. Hits you receive help estimate Attack or Special Attack. Later damage calculations, ThreatLens rankings and KO chances use one feasible example near the middle of the ranges. The listed KO odds describe that example. Damage alone does not identify Speed or a unique EV and IV spread. HP rounding, missing item information and unknown builds can leave multiple possibilities. Doubles tracks two active Pokémon per side and calculates damage for one attacker and one defender at a time.

Opponent stat estimates stay in memory during the current battle. Finishing the battle or starting another clears them. Saved summaries and exports exclude predictions.

The reader is experimental. It uses the verified PokeMMO window and never falls back to a desktop capture. OCR can miss events, nicknames, wrapped text or changes between readings. It sends no game commands and saves neither screenshots nor raw chat to history. Some moves and effects are unsupported. Manually verify the estimates and check [PokeMMO's rules](https://support.pokemmo.com/knowledgebase/article/penalty-policy) before using live assistance. This project makes no claim of staff approval.

After an in-app upgrade, the new page shows a short dismissible summary once when the installed version and previous-version evidence match. Fresh installs and update checks alone do not trigger it.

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
