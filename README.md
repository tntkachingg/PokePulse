# PokePulse V2.4

Free PokeMMO companion with an offline Pokédex, build and move search, team planning, an item Wiki, calculators, timers, and guided tutorials in seven languages.

[Portable Windows ZIP](https://github.com/tntkachingg/PokePulse/releases/latest/download/PokePulse-Portable.zip) · [Full Windows ZIP](https://github.com/tntkachingg/PokePulse/releases/latest/download/PokePulse-Windows.zip) · [Browser edition](https://github.com/tntkachingg/PokePulse/releases/latest/download/PokePulse.html) · [Changelog](CHANGELOG.md)

**New in V2.4** · Save and share teams in [Team Vault](#team-vault-in-v24), check which Pokémon you already have and plan catches, gym runs and training in the [Lens Gallery](#team-review-and-the-lens-gallery).

## Team Vault in V2.4

Upgrading from V2.3? Export a backup in Settings, then use Check for updates. For a manual installation, close PokePulse, extract the ZIP to a separate folder and run PokePulse.exe. Both Windows editions use your existing local profile.

In Team planner, open Team Vault and choose Import. Paste this example, then select Preview. You should see Garchomp, Skarmory and Gyarados.

PP-T1-AwG9Mg0DCExpZmUgT3JiBABZAVEBvADyBPwAAAD8Hx8fHx8fAOMyAwELTXVzY2xlIEJhbmQEAZ0BugGUAA4E_AAAAPwfHx8fHx8AgjINAQlMZWZ0b3ZlcnMEAV0AfwBZAacE_AAAAPwfHx8fHx99qhlb

Choose Save team to keep a copy without changing your lineup. Choose Load to use the sets in the planner and BattleLens. Use Share, then PokePulse and Copy, to share the same sets with another PokePulse user. PP-T1 codes require V2.4 or later.

## Team review and the Lens Gallery

Open Team planner and choose Import to preview a PokePulse code or Showdown text. You can inspect an imported team before deciding whether to load it.

- **Legality check** traces moves through earlier evolutions, including egg moves, level requirements, tutors and machines. Review any missing source, hidden ability or event-only item. The local catalog cannot confirm current tier bans, simultaneous move legality or every unlock condition.
- **Team ratings** list uncovered attacking types and weaknesses with no resistant teammate. The remaining three scores count speed options, hazard placement and removal, and sources of recovery. These are planning targets. They do not predict win probability.
- **Build this team** compares all six sets with BoxLens. It assigns each inventory entry once, including pre-evolutions. Review the proposed links before choosing Create plans. Existing budgets and checklist progress stay with the project.
- **Folders and history** are local to the character. Type a folder name or choose a preset. Save changes to a named team under its existing name to keep up to ten prior versions. History shows what will change before a restore. Shared codes omit names, folders, inventory, history and prices.
- **DexLens** shares catch marks with Journey’s Living Dex. Filter by region, number or species. The route picks up to five areas covering the most remaining species at each step. Conditions and rarity still apply. This is a coverage estimate and may require additional travel. Add from BoxLens is optional.
- **RouteLens** starts with 42 leader stops across five regions. Toggle regions, skip a stop or change the order with the arrows. Supply your own payouts, costs and times, then choose Recalculate. Log win also updates MarketLens. Unverified stops have no recorded cooldown.
- **TrainingLens** uses team targets or a default set. Review your starting EVs before recalculating. Unknown BoxLens values start at zero. The plan separates horde battles, individual encounters and any remainder. Check horde size, multiplier and access in game. Experience estimates use the standard growth curve and your XP per fight. Do not add EV and XP fight counts if the battles overlap.

Use one window for a character when possible. If two windows edit the same record, reopen the character to see the latest saved state. Export a backup before transferring profiles.

### Data behind the estimates

The local PokePulse species, move, encounter and item catalogs supply the lookups. TrainingLens uses [experience groups by National Pokédex number](https://bulbapedia.bulbagarden.net/wiki/List_of_Pok%C3%A9mon_by_experience_type) and [cumulative experience by level](https://bulbapedia.bulbagarden.net/wiki/Experience). Consult the [PokeMMO rematch rules](https://support.pokemmo.com/knowledgebase/article/trainer-and-gym-leader-rematches) for current gym requirements.

## More planning tools

- **Team Vault** in Team planner saves up to 60 named teams per character. PP-T1 codes contain the ordered species, levels, items, abilities, natures, moves, EVs and IVs. They exclude local names and notes. Codes work offline. Anyone with the code can read the sets. The checksum detects copying errors. Basic Showdown text also works for supported sets.
- **Development plans** start with Plan build in Team planner. Review where to catch the Pokémon, track its target set and costs in BoxLens, then use BreedingLens to estimate a route. If you have a priced route for the same target, you can apply its cost to that plan.
- **Battle analytics** in BattleLens → History summarizes recorded matches. Filter by mode or lineup to compare outcomes, opposing Pokémon and first faints. Win rate counts decided matches only.
- **FarmLens** in MarketLens → Farming compares net earnings per hour and estimates time to a goal. Mark completed runs to include them in session totals. Leave estimates unchecked.
- **Session recap** opens when you end a play session on the Dashboard. It summarizes recorded progress and transactions during the session. Missing activity cannot be reconstructed.

## Windows desktop and first launch

Open **PokePulse.exe** after extracting the ZIP. The app runs in a dedicated Windows window using [Microsoft WebView2 Evergreen](https://developer.microsoft.com/microsoft-edge/webview2/). It requires x64 Windows 10 or 11, .NET Framework 4.8 and the WebView2 Runtime. If the runtime is missing, install it from Microsoft. External articles open in your browser. The HTML download remains available separately.

## Play PokeMMO

1. In the Windows app, select **Dashboard → Play PokeMMO**. On first use, a Windows file picker opens. You can also choose **Settings → General → Play PokeMMO → Choose PokeMMO.exe**.
2. Select the actual **PokeMMO.exe** in your local game installation. Shortcuts and network drives are unsupported. Choosing the file saves its location.
3. Select **Play PokeMMO** again to start the game.

The path stays on this PC for your Windows user and is excluded from character backups. If you move the game, use **Change file** in General settings. **Forget path** clears the saved location and leaves your game files intact.

**Play PokeMMO** opens the game from PokePulse. The optional **Start with PokeMMO** setting opens PokePulse when the game starts. You can use either independently. The standalone HTML edition has no Windows launch controls.

## Move existing characters once

1. If you are upgrading from V2.1 or earlier, export a backup in **Settings** before upgrading. If the old updater keeps downloading the ZIP, close the old launcher and extract the current ZIP into a fresh folder. Disable **Start with PokeMMO** first if the old watcher stays running.
2. In the new desktop window, open **Settings → General → Import previous profiles**. A single-character backup or a combined export works. Imports create separate characters. Verify your active team, notes and timers, then re-enable any desired notifications.
3. Already upgraded without a backup? Choose **Open transfer page** on the first tutorial screen or in **Settings → General**. This opens the local page in the old browser. Use the original browser profile and select **Export all characters**. Return to the desktop window and import the saved file. For a standalone HTML installation, export from the original file and browser instead.

The original data stays in the previous browser. Future desktop updates use the same local profile under `%LOCALAPPDATA%\PokePulse\Profile`. Backups contain private information, including notes. Keep them locally. Reattach custom clips after moving devices. **Export all characters** includes saved battle summaries. The single-character backup excludes them. Recovery snapshots and cached media stay in their original storage.

## Settings and guides

- **Sounds** lets each character choose a master level, mute while minimized, retain important alerts, and adjust volume and effects for 16 events. Use **Preview** to listen or attach your own WAV, MP3 or OGG clip up to 2 MB. The first five seconds play. New characters start with sound off.
- **Tutorial** beside the language switch opens a 14-step introduction and guides for BattleLens, ThreatLens, ShinyLens, BoxLens, BreedingLens, MarketLens, PulseVision and WikiLens. Choose any of the 61 chapters, replay a guide, skip it or turn off automatic help.
- **Language** includes English, Spanish, Brazilian Portuguese, French, German, Italian and Simplified Chinese. OCR supports English and Spanish game text. The separate WikiLens utility has English and Spanish help. Some data, names, reports and guides remain in English.
- **Legal & FAQ** is available in the sidebar, Settings and the page footer. Search 23 questions and their answers in any of the seven display languages. Expand a category to read about privacy, game safety, features or rights. The panel includes a privacy summary, the review date, the app version, **View Source Code**, official game rules and U.S. legal references.

## Report a bug

Choose **Report a bug** below **Settings** in the sidebar. Check the affected section and choose **Continue to GitHub**. Sign in, give the issue a short title, describe what happened, list the steps to reproduce it and explain what you expected. Select **Create** to post it. Anyone can read the report and replies. Keep passwords, personal details, private notes and game chat out of the thread.

The link contains the release, selected section and blank prompts. PokePulse attaches no logs, profiles or screenshots. If the link fails, open [PokePulse Issues](https://github.com/tntkachingg/PokePulse/issues) and select **New issue**. If a matching report exists, add your findings there.

**Settings → General → Developer key** unlocks local shortcuts to the open and closed issue lists. Clemont appears in the upper right while this window is unlocked. Select the portrait and choose **Lock** to return to N. Closing the window also locks it. The key is a convenience for the local interface. GitHub determines who can manage issues.

## Customize the sidebar

Select **Trainer**, **Explore**, **Lens Gallery**, **Resources** or **Toolkit** to hide or show its links. Open **Lens Gallery → BattleLens** for battle tracking. You can also focus a heading with Tab and press Enter or Space. Each character remembers your choices. Closing a section keeps your current page open and highlights its heading. **Settings** and **Check for updates** stay available even with all five sections closed.

## Explore PokePulse

- **Dashboard** lets you reorder or hide cards, set daily goals and log your sessions. Use **Ctrl + K** to search. Configure Alt + number shortcuts in Settings. The compact overlay uses picture-in-picture where supported and a separate window elsewhere.
- **Journey** starts from **Plan route** on a location. Choose a starting point, check milestones and follow the suggested connections. The five maps are schematic. They cover known travel corridors, so some trips still need manual planning. Confirm arrival after a ferry crossing.
- **ShinyLens** counts single encounters, hordes of three or five and mixed hordes. Check the species count and use Undo after mistakes. Track remaining PP, berry cost and charm time. Odds summarize the encounters recorded so far. No encounter count guarantees a shiny.
- **BoxLens** reviews pasted party details, IVs and EVs. Check the proposed team before confirming it. Look up move sources, including prior evolutions, plan EV training and estimate team costs.
- **BreedingLens** plans supported same-line pairings using up to six owned breeders. Check gender, nature, braces, egg moves, ability inheritance and your own prices before spending money.
- **MarketLens** uses your price entries to track asking prices, inventory, profit, cooldowns and estimated farming returns. Listings can change before a sale.
- **BattleLens** adds strategy guidance, battle review and configurable PvE estimates. Check the assumptions before choosing a move. Boss-specific mechanics can change the outcome.

## Use PulseVision

Paste text in any edition to try the reading tools. In the Windows launcher, choose a mode, calibrate the crop and pick a 1, 2, 4 or 8 second interval. BattleLens and PulseVision take turns using the reader. Live activity can reuse their scans. Screen reading is optional and starts off. The reader operates on the verified game window and sends no inputs to the game.

For automatic encounter counting, two matching readings count once. Two blank readings let the same encounter text count again. Missed frames or changes in text can lead to missed or duplicate counts. The possible shiny alert reads text, not sprite colors. Always check the game yourself. Windows OCR was tested on synthetic examples. Live results depend on the game layout, language and window size. Check the [game rules](https://support.pokemmo.com/knowledgebase/article/penalty-policy) and [macro FAQ](https://support.pokemmo.com/knowledgebase/article/macroing-faq) before using live assistance.

## Keep your progress

**Settings** keeps separate characters and up to five recovery snapshots per character. You can export your characters before moving devices. The Discord privacy option hides your current section.

## Find a location

Open **Locations** under Resources or use **Ctrl + K**. Search by town, landmark or route number. Include a region to distinguish places with the same name, such as **Kanto Route 1** and **Unova Route 1**. In Spanish, **Ruta 1** also works. The location directory has 445 places in five regions.

- Choose a nearby landmark to continue exploring. Nearby places help with orientation. They do not guarantee a direct path or that your character can access it yet.
- Switch between **Pokémon** and **Items** to see encounter conditions or item sources. Filter the records by name or method. Select an item to see its Wiki sources at that location and choose **All sources** for other regions.
- The Wiki shows region, nearby landmarks and original item details such as floor, cost and pickup instructions. Region-wide shops, general events and other sources without a known site stay general. See the regional geography files for references and **Wiki → Sources** for the bundled item and encounter data.

## Start with PokeMMO on Windows

Open **Settings → Start with PokeMMO**. This is off by default. When enabled, the launcher watches for one verified PokeMMO game window and starts at sign-in for your Windows account. It can open BattleLens automatically and skips duplicate launches by default. The watcher checks window and process identity locally without capturing the screen. BattleLens reading still requires **Start tracking**.

The optional minimize and close settings apply only to the window PokePulse opens for the game. Save edits before leaving. Turn automatic launch off in the same folder before moving or deleting the EXE. An in-place update keeps that path. The setting is separate from browser backups. The standalone HTML edition has no Windows startup controls.

[Read the release notes](CHANGELOG.md).

## Find a teammate

Select a member in **Team planner → Find a teammate**. The offline snapshot covers 141 species or forms and lists up to six partners per entry from [PokeMMO StratDex](https://mmoshowdown.com/dex/tiers/), retrieved December 18, 2026. Each percentage describes how often that partner appeared alongside the selected Pokémon in the displayed PokeMMO Showdown tier. Sample sizes vary. Use the source links to check current data. A pairing does not guarantee a win or establish eligibility for another tier. The local type recommendations also work for Pokémon outside the snapshot.

## Try BattleLens

Open **BattleLens** directly below **Team planner**. Its own 15-part tutorial opens on first use unless you chose **Ignore all help prompts**. Replay it, skip it or jump to a topic at any time. **Load practice battle** creates a local matchup without reading the game.

- **Live battle** tracks both parties, switches, HP, moves, PP ranges, status, boosts and field effects. Use **Edit**, **Next turn**, **Undo** or **Paste battle text** to correct missed information. Select PvE in **New battle** for wild encounter warnings and catch estimates. The catch rate is a manual input.
- **ThreatLens** ranks opponents by urgency. The alert in **Live battle** highlights the opponent whose strongest modeled hits would remove the greatest average share of your remaining team’s HP. It shows the most exposed teammate and a response when possible. Select either move to check the damage. A switch candidate can withstand the modeled entry damage and hits before acting. A free switch avoids taking a hit on entry. Check for unrevealed moves, items and abilities.
- **Damage** compares rolls, priority, Speed and KO chances for landed moves. It also shows the current opponent stat ranges and offers **Reset estimates**. In **Infer EVs and IVs**, enter exact HP losses from comparable hits and choose **Find possible stats**. For supported moves, **Use for this battle** applies the observation to the opponent estimate.
- **Simulator** copies live data for independent changes. **History** saves up to 50 summaries on this device only when you choose **Finish & save**. Unsaved battles and simulations end when you close the page. History and capture calibration are separate from Settings backups.
- **Settings** calibrates the battle-log region and optional printed HP percentages. Select the game text language and install its Windows OCR language pack. Open one visible game window and use **Start tracking** in the Windows launcher. The capture stays active while browsing other app sections. Use **Stop tracking** to end it. **Pop out** opens a read-only companion window.

### Start live tracking

1. Open one visible game window, show only battle messages in the log and stop any active PulseVision scan.
2. In **BattleLens → Settings**, fit the first box around the log and choose the correct game language. Select **Save calibration + Start tracking**. The diagram shows the area you chose. It cannot tell you whether the text is readable.
3. If a practice battle or a finished battle is open, choose the mode and format, then select **Create battle**. Confirm **Start tracking** in the window-reading prompt. Saving calibration alone leaves tracking off.

| Status | What to do |
| --- | --- |
| Previous result ignored | Wait for a fresh message. The first scan ignores a previous battle’s closing lines. |
| Text found · Check log area and language | Windows found text but BattleLens could not match the log lines. Tighten the box around the battle messages and check the game language. |
| Reconnecting | Wait for up to three retries. If the status changes to **Connection lost**, select **Start tracking** again. |

### How damage estimates work

Unknown opponents start with 0 EVs and 0 IVs in all six stats and a neutral nature. BattleLens respects your team's data, suggested sets you choose and the values you enter in **Edit**. Keep the estimate box checked when entering a guess.

In singles, BattleLens updates the possible opponent stats when a known direct move matches an observed HP drop. Hits you deal help estimate HP and Defense or Special Defense. Hits you receive help estimate Attack or Special Attack. Later damage calculations, ThreatLens rankings and KO chances use one feasible example near the middle of the ranges. The listed KO odds describe that example. Damage alone does not identify Speed or a unique EV and IV spread. HP rounding, missing item information and unknown builds can leave multiple possibilities. Doubles tracks two active Pokémon per side and calculates damage for one attacker and one defender at a time.

Opponent stat estimates stay in memory during the current battle. Finishing the battle or starting another clears them. Saved summaries and exports exclude predictions.

The reader is experimental. It uses the verified PokeMMO window and never falls back to a desktop capture. OCR can miss events, nicknames, wrapped text or changes between readings. It sends no game commands and saves neither screenshots nor raw chat to history. Some moves and effects are unsupported. Manually verify the estimates and check [PokeMMO's rules](https://support.pokemmo.com/knowledgebase/article/penalty-policy) before using live assistance. This project makes no claim of staff approval.

After an in-app upgrade, the new page shows a short dismissible summary once when the installed version and previous-version evidence match. Fresh installs and update checks alone do not trigger it.

## Start here

Extract the ZIP before you run **PokePulse.exe**. In the full Windows package, keep **PokePulse.html** beside the EXE. The portable version has its own embedded copy. The launcher opens its own window. Both executables are unsigned.

Press **Ctrl + K** and enter **065** to find Alakazam. Select a move to check how to learn it. Use **Back** at the top left to return to the previous page with your filters intact.

## Features

- **Pokédex and builds** — Browse 667 species and forms, compare moves, and check evolution, training and encounter routes.
- **Pokémon finder** — Combine moves, types, abilities, regions and six base stats. Try `Grass, Fighting, Spore, Atk >= 100`.
- **Team planner** — Pick up to six teammates and find resistances to shared weaknesses.
- **Wiki and field guide** — Search 2,214 item records, save notes and check recorded sources.
- **Calculators and timers** — Estimate odds, costs and EVs. Set reminders with optional desktop alerts.
- **Personalization** — Choose one of seven languages, switch among 24 themes and back up local settings.

New users see a 14-step tutorial. **Skip** or **Esc** closes it. Use **Tutorial** beside the language switch to replay it. **Ignore all help prompts** hides automatic help and tips without changing timer preferences.

## Pick up where you left off

PokePulse reopens the last section on this device. Pokémon pages also remember the species, tab and build. To start on the default page each time, turn off **Settings → On startup → Reopen my last page**. Save any unfinished edits before closing.

## Grade a Pokémon

Open **Pokémon builds → EV & IV grades**, select a build and enter your values. Either side works on its own.

- **EV grade** measures progress toward the selected spread. Each stat earns points up to its target. Extra EVs in another stat cannot make up a shortfall. Enter whole values from 0 to 252 with a maximum of 510 across the six stats. **Save EV** updates the training log for that species.
- **IV grade** scores how close each included IV is to its goal. Choose 31, choose 0 for a deliberately low stat, or select **Skip**. A perfect match earns 31 points per included stat. Each point away costs one. **Save IV** remembers the IVs and goals for that species.

An exact match earns **S**. The other grades start at 90% for A, 80% for B, 70% for C and 60% for D. Below 60% earns F. The grades measure your chosen targets. They do not predict battle outcomes. Backups include saved values and goals.

## Discord Rich Presence for Windows

Open the Discord desktop app, sign in, launch **PokePulse.exe** and turn on **Settings → Discord Rich Presence → Show PokePulse on Discord**. Sharing starts off. Once enabled, it resumes each time you open PokePulse on this device. Your Discord activity privacy settings determine who can see it.

By default, when enabled, Discord receives the PokePulse identity, the icon of N from Pokémon Black and White, the current section and elapsed time. No searches, Pokémon names, team members, EVs, IVs or notes are included. Turn the switch off or close all PokePulse windows to stop sharing. Rich Presence requires the Windows launcher. Discord loads the icon from the public PokePulse repository.

## Live PokeMMO activity and story tracking

Open **Settings → General → Discord Rich Presence** in PokePulse.exe. All three new switches start off. These experimental readers use Windows text recognition on the verified game window only. No game hook, memory access, input automation or desktop capture is used. This is an independent tool. Check the game’s rules before use.

1. With the readers off, select **Local preview · 30s**. Keep one PokeMMO window open and unminimized. The preview ends after 30 seconds or when you leave Settings. It sends no game readings to Discord and saves no story activity.
2. For Discord, enable **Show PokePulse on Discord** and leave **Hide my current section** off. Choose **activity**, **location**, or both. Anyone who can see your activity may also see your shared location. **Stop reading** turns off all three readers. The square stop control in the top bar is labeled **Discord** for shared activity or **OCR** for local reading. Regular Discord activity can still show your PokePulse section until you turn that off too.
3. For a private record, choose **Remember my last story activity locally**. This reads activity and location even with Discord off. It keeps one place ID, story step ID and time per PokePulse character, outside exports. Check **Dashboard** or **Journey** to return to a recognized gym, Elite Four challenge or the location of a pending story objective. Mark completed objectives yourself in Journey. Completed steps drop out of view. **Forget** removes the saved stop.
4. If your layout differs, use **Adjust reading areas**. Measure from the upper left of the game content in percentages. X and Y locate the corner, W and H are width and height. Select English or Spanish to match the installed Windows OCR language. Use a region hint for repeated route numbers. Return to Auto after changing regions.

Activity and location normally need two matching readings about two seconds apart. Shared scans use the active Lens language, interval and available crop space. Discord can take a few more seconds to refresh. The preview shows the proposed text. Check your Discord profile to confirm what others see. Only built-in activity and place labels can be sent. Unclear text falls back to Playing PokeMMO and an unavailable window clears game details. Text recognition can miss brief events or mistake similar screens. It cannot determine your exact movement, intent or quest progress.

## Updates

**Moving from V1.2 or earlier**

The updater in V1.2 and earlier cannot follow the repository rename. Download **PokePulse-Portable.zip** or **PokePulse-Windows.zip** once from the new repository. Export a backup in Settings, close the old app windows and allow up to five minutes for the old launcher to exit. Extract the ZIP to a writable folder and run **PokePulse.exe** from that folder. Use the same Windows account and browser profile to pick up where you left off. Update any shortcut you use to open the new EXE.

**Windows updates from V1.2.1 onward**

With update alerts on, PokePulse checks for stable GitHub releases at every launch and daily while open. On your first launch, the check runs after you finish or dismiss the tutorial. When a newer release is available, the Furret notice above **Check for updates** stays visible until the update is installed.

When alerts and automatic installation are on, PokePulse downloads the ZIP for your Windows edition, verifies the release and SHA-256 digest and applies the update. The launcher restarts in the background. Save any unfinished work before selecting **Reload now**, or use the new page next time you open the app.

- The portable edition replaces its EXE. The full Windows edition also replaces its HTML and bundled data. WikiLens and the label pack are updated in their original locations only if installed and changed.
- The updater leaves your backups, other files, source folder, custom mods and game installation alone. Desktop updates keep the existing desktop profile. Moving from a browser profile requires the one-time transfer above.
- For manual installation, switch off automatic installation under **Settings → Updates**. **Check for updates** remains available even if you disable alerts.
- If the app cannot confirm the update, choose **Verify installed version**. This checks the running launcher locally without downloading the package again. If the new version is installed, save your work and choose **Reload now**. If verification still fails, save your changes, close PokePulse and reopen **PokePulse.exe** from the same folder. Check the version before retrying.
- If Windows blocks a replacement, close WikiLens and check that the folder is writable. The installer attempts to roll back any files it already changed. Use **Retry installation** while the launcher is running. PokePulse keeps the verified package in memory for retries after a file lock and rechecks its digest. If another window finished the update, save any edits and choose **Reload now**.
- If rollback cannot finish, PokePulse retains recovery files and stops further installation attempts in that session. Export your backup and close the app before restoring the previous Windows or portable ZIP.

**Browser edition**

Export a local backup in Settings before moving to **PokePulse.html** or changing its path or browser profile. Download and open the new HTML, then restore the backup in Settings to bring over your saved data. Browser updates use manual downloads.

## What is WikiLens?

**WikiLens.exe** is an optional Windows tool that reads a name from a small area of your screen. Find it in **Optional** in the portable ZIP or beside the launcher in the full ZIP. It works independently of PokeMMO.

1. Open WikiLens and choose **Select visible name**.
2. Click the middle of an item or Pokémon name, or drag a box around the text. Press **Esc** to cancel.
3. Check and correct the result. Choose **Copy** to paste it into PokePulse, or **Search public wiki** to look it up online.

Windows recognizes text locally using optical character recognition (OCR). WikiLens only captures the area you select and keeps no screenshot history. The public search sends the displayed text to the wiki. You can type the name if Windows cannot read it. WikiLens cannot identify a Pokémon from its picture alone.

## Data and privacy

Teams, notes and preferences stay in the active desktop or browser profile. Export a backup in Settings before moving to another device or profile. Desktop notifications start off and require permission. Keep the window open for timers.

The reference data is a snapshot. Check current availability in game. A move listed for a prior evolution describes a learning route, not a guaranteed wild encounter. Some game data and guides remain in English. Update checks, external articles and fresh Alphapedia reports use the internet. The core guide works offline.

The developer portrait uses [Ken Sugimori’s artwork of Clemont from Pokémon X and Y](https://archives.bulbagarden.net/wiki/File:XY_Clemont.png). The app icon uses [Ken Sugimori’s artwork of N from Pokémon Black and White](https://archives.bulbagarden.net/wiki/File:Black_White_N.png). This free fan project is independent of PokeMMO and the Pokémon rights holders. Third-party names, illustrations and trademarks belong to their respective owners. See the [user guide and credits](Start-here.md) and [feature coverage](Feature-status.md) for data sources and limitations.

## Build from source

Use the repository or the **source** folder of the full Windows package.

Run these commands in the source folder with Python 3.11 or newer and Node.js 24. No package downloads are needed.

```sh
python build.py
node checks.cjs
```

Open `dist/PokePulse.html` to use the optional HTML build. For the desktop build use x64 Windows 10 or 11, .NET Framework 4.8, Windows Runtime metadata, an installed OCR language and the WebView2 Evergreen Runtime. Restore [Microsoft.Web.WebView2 1.0.2365.46](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2365.46) into your NuGet cache or point `WEBVIEW2_SDK` at its extracted package directory. The builder verifies the SDK files and embeds the x64 loader and managed Core and WinForms assemblies in each executable. The [Microsoft SDK terms](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2365.46/License) apply to these components. Run the build from this folder.

```sh
python Build-Windows.py
```

The build writes both ZIPs to `dist/`. It tests complete and partial installation updates, failed updates, rollback, launcher restart, grading rules, page restore, simulated Discord desktop connection, embedded page, synthetic OCR, bundled icons, starter labels and portable launch from an empty folder.

Run `dist\PokePulse.exe --check-desktop` from PowerShell for an isolated WebView2 startup, tutorial and sound-panel check. The test uses a temporary profile. A zero process exit code indicates success.
