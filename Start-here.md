# PokePulse V2.4 • PokeMMO companion for Windows

## Team Vault in V2.4

Upgrading from V2.3? Export a backup in Settings, then use Check for updates. For a manual installation, close PokePulse, extract the ZIP to a separate folder and run PokePulse.exe. Both Windows editions use your existing local profile.

Look under Team planner for the team checker, ratings, inventory matching and history. Open Lens Gallery for DexLens, RouteLens and TrainingLens. The README explains the estimates and their limits.

In Team planner, open Team Vault and choose Import. Paste this example, then select Preview. You should see Garchomp, Skarmory and Gyarados.

PP-T1-AwG9Mg0DCExpZmUgT3JiBABZAVEBvADyBPwAAAD8Hx8fHx8fAOMyAwELTXVzY2xlIEJhbmQEAZ0BugGUAA4E_AAAAPwfHx8fHx8AgjINAQlMZWZ0b3ZlcnMEAV0AfwBZAacE_AAAAPwfHx8fHx99qhlb

Choose Save team to keep a copy without changing your lineup. Choose Load to use the sets in the planner and BattleLens. Use Share, then PokePulse and Copy, to share the same sets with another PokePulse user. PP-T1 codes require V2.4 or later.

## Play PokeMMO

1. In the Windows app, select **Dashboard → Play PokeMMO**. On first use, a Windows file picker opens. You can also choose **Settings → General → Play PokeMMO → Choose PokeMMO.exe**.
2. Select the actual **PokeMMO.exe** in your local game installation. Shortcuts and network drives are unsupported. Choosing the file saves its location.
3. Select **Play PokeMMO** again to start the game.

The path stays on this PC for your Windows user and is excluded from character backups. If you move the game, use **Change file** in General settings. **Forget path** clears the saved location and leaves your game files intact.

**Play PokeMMO** opens the game from PokePulse. The optional **Start with PokeMMO** setting opens PokePulse when the game starts. You can use either independently. The standalone HTML edition has no Windows launch controls.

## BattleLens and update recovery

- **BattleLens** needs one visible PokeMMO window with the battle log open. Stop any PulseVision scan. In **BattleLens → Settings**, set your game language, position the log box and choose **Save calibration + Start tracking**. If a practice or completed battle is open, select the mode and format, then **Create battle**. Confirm **Start tracking**. Temporary connection failures trigger up to three retries. If the status says **Connection lost**, start tracking again.
- **Verify installed version** checks the running launcher locally if an update loses contact during the restart. When confirmed, save your work and choose **Reload now**. If the status remains uncertain, save your work, close PokePulse and reopen **PokePulse.exe** from the same folder. Check the version before retrying.

## Live PokeMMO activity and story tracking

Open **Settings → General → Discord Rich Presence** in PokePulse.exe. All three new switches start off. These experimental readers use Windows text recognition on the verified game window only. No game hook, memory access, input automation or desktop capture is used. This is an independent tool. Check the game’s rules before use.

1. With the readers off, select **Local preview · 30s**. Keep one PokeMMO window open and unminimized. The preview ends after 30 seconds or when you leave Settings. It sends no game readings to Discord and saves no story activity.
2. For Discord, enable **Show PokePulse on Discord** and leave **Hide my current section** off. Choose **activity**, **location**, or both. Anyone who can see your activity may also see your shared location. **Stop reading** turns off all three readers. Regular Discord activity can still show your PokePulse section until you turn that off too.
3. For a private record, choose **Remember my last story activity locally**. This reads activity and location even with Discord off. It keeps one place ID, story step ID and time per PokePulse character, outside exports. Check **Dashboard** or **Journey** to return to a recognized gym, Elite Four challenge or the location of a pending story objective. Mark completed objectives yourself in Journey. Completed steps drop out of view. **Forget** removes the saved stop.
4. If your layout differs, use **Adjust reading areas**. Measure from the upper left of the game content in percentages. X and Y locate the corner, W and H are width and height. Select English or Spanish to match the installed Windows OCR language. Use a region hint for repeated route numbers. Return to Auto after changing regions.

Activity and location normally need two matching readings about two seconds apart. Shared scans use the active Lens language, interval and available crop space. Discord can take a few more seconds to refresh. The preview shows the proposed text. Check your Discord profile to confirm what others see. Only built-in activity and place labels can be sent. Unclear text falls back to Playing PokeMMO and an unavailable window clears game details. Text recognition can miss brief events or mistake similar screens. It cannot determine your exact movement, intent or quest progress.


**PokePulse is free.** There is no paid edition or activation fee. If someone charged you to access the program, you were scammed. Keep your receipt and contact your payment provider.

## Reporting problems

Choose **Report a bug** below **Settings**. Confirm the affected section and continue to [GitHub Issues](https://github.com/tntkachingg/PokePulse/issues). Describe how to reproduce the problem. Sign in and select **Create** to publish a public thread. No logs, screenshots or profiles are attached automatically. Leave out personal information.

## Windows desktop and first launch

Open **PokePulse.exe** after extracting the ZIP. The app runs in a dedicated Windows window using [Microsoft WebView2 Evergreen](https://developer.microsoft.com/microsoft-edge/webview2/). It requires x64 Windows 10 or 11, .NET Framework 4.8 and the WebView2 Runtime. If the runtime is missing, install it from Microsoft. External articles open in your browser. The HTML download remains available separately.

### Move existing characters once

1. If you are upgrading from V2.1 or earlier, export a backup in **Settings** before upgrading. If the old updater keeps downloading the ZIP, close the old launcher and extract the current ZIP into a fresh folder. Disable **Start with PokeMMO** first if the old watcher stays running.
2. In the new desktop window, open **Settings → General → Import previous profiles**. A single-character backup or a combined export works. Imports create separate characters. Verify your active team, notes and timers, then re-enable any desired notifications.
3. Already upgraded without a backup? Choose **Open transfer page** on the first tutorial screen or in **Settings → General**. This opens the local page in the old browser. Use the original browser profile and select **Export all characters**. Return to the desktop window and import the saved file. For a standalone HTML installation, export from the original file and browser instead.

The original data stays in the previous browser. Future desktop updates use the same local profile under `%LOCALAPPDATA%\PokePulse\Profile`. Backups contain private information, including notes. Keep them locally. Reattach custom clips after moving devices. **Export all characters** includes saved battle summaries. The single-character backup excludes them. Recovery snapshots and cached media stay in their original storage.

### Settings and guides

- **Sounds** lets each character choose a master level, mute while minimized, retain important alerts, and adjust volume and effects for 16 events. Use **Preview** to listen or attach your own WAV, MP3 or OGG clip up to 2 MB. The first five seconds play. New characters start with sound off.
- **Tutorial** beside the language switch opens a 14-step introduction and guides for BattleLens, ThreatLens, ShinyLens, BoxLens, BreedingLens, MarketLens, PulseVision and WikiLens. Choose any of the 61 chapters, replay a guide, skip it or turn off automatic help.
- **Language** includes English, Spanish, Brazilian Portuguese, French, German, Italian and Simplified Chinese. OCR supports English and Spanish game text. The separate WikiLens utility has English and Spanish help. Some data, names, reports and guides remain in English.

## Upgrade from V1.2 or earlier

The updater in V1.2 and earlier cannot follow the repository rename. Export a local backup in Settings and download the new Windows ZIP once. Close the old app windows and allow up to five minutes for the old launcher to exit. Extract the ZIP and run **PokePulse.exe** from that folder using the same Windows account. If you move to another profile, restore your backup in Settings. Import replaces the current lists and preferences. [Get the latest release](https://github.com/tntkachingg/PokePulse/releases/latest)

## Customize the sidebar

Select **Trainer**, **Explore**, **Lens Gallery**, **Resources** or **Toolkit** to hide or show its links. Open **Lens Gallery → BattleLens** for battle tracking. You can also focus a heading with Tab and press Enter or Space. Each character remembers your choices. Closing a section keeps your current page open and highlights its heading. **Settings** and **Check for updates** stay available even with all five sections closed.

## New in V2.0

- Customize **Dashboard**, track daily goals, log play sessions, switch character profiles and restore recent automatic backups.
- Choose **Plan route** from a location to open **Journey**. Follow regional connections and ferry links, mark progress and save stops.
- Count singles and mixed hordes in **ShinyLens**. Track PP, berry costs, charm time and estimated odds.
- Review party text and training plans in **BoxLens**, compare breeding steps in **BreedingLens** and record prices, inventory and profit in **MarketLens**.
- Try **PulseVision** with pasted text. Optional Windows window reading is experimental. Check readings against the game, especially for shiny encounters.
- Try the new **BattleLens** strategy and review tools. Estimates depend on the moves, abilities and stats you supply.

- Open **Locations** or press **Ctrl + K** and type a route, city or landmark. Filter by region and select a place to compare Pokémon and items.
- Select a place in **Wiki** to explore the surrounding area. Use **Back** to return to the item.
- Under **Settings → Start with PokeMMO**, optionally enable the local Windows watcher. Turning it on starts the watcher at sign-in for your account. Turn it off before moving or deleting this copy. Screen reading is independent and stays off until you start tracking.

## New in V1.3

- Open **BattleLens** below **Team planner** and choose **Load practice battle**. Follow the tutorial to explore live tracking, PP, damage, ThreatLens and the simulator.
- After a direct hit in singles, check **Damage** for estimated opponent stats. Estimates clear when the battle ends. Use **Finish & save** to keep a local summary without predictions.
- Windows game-window reading is experimental and starts off. Check the text language, calibrate the regions in BattleLens settings and verify missed events manually. See [README.md](README.md) for details.
- Open **Team planner** and choose **Find a teammate** to compare StratDex usage, resistances and shared weaknesses.
- After an in-app update, a short summary shows what changed.

## New in V1.2.1

- PokePulse uses the icon of N from Pokémon Black and White in the app, browser tab, Windows executables and Discord Rich Presence.
- With alerts on, the app checks for stable releases at every launch and daily while open. The first check runs after you finish or dismiss the tutorial. The Furret notice above **Check for updates** stays visible until the update is installed.
- When alerts and automatic installation are enabled, the launcher installs the ZIP for your Windows edition. Use **Settings → Updates** to change these choices.
- The launcher replaces its own EXE, the external app page in the full edition and any installed WikiLens or label pack that changed. Personal files and browser storage remain in place.
- After the background restart, select **Reload now** when you have saved any open edits. If replacement fails, close any other apps using the files and retry from **Check for updates**. See [README.md](README.md) for details.

## New in V1.2

- **Last page** opens your most recent section, including the Pokémon, tab and selected build. Turn this off under **Settings → On startup**. The Back history is still limited to the current session.
- **EV & IV grades** on each Pokémon page compares EVs with the selected plan and IVs with your own targets. Each side has its own save button. EVs are shared with the training log. Pick an IV target of 0 or 31, or skip a stat. See [README.md](README.md) for scoring.
- **Discord Rich Presence** first became available in the V1.2 Windows launcher. In the current version, sign in to desktop Discord and enable sharing in Settings. PokePulse shares the current icon, section and elapsed time. Discord controls visibility. This opt-in stays on this device and is excluded from backups.

## New in V1.1

- Use **Back** beside the search bar to retrace pages, species, tabs and filters. The Wiki also has separate lookup controls.
- **Check for updates** first appeared in the sidebar and Settings. V1.1 introduced a dismissible banner for newer releases. V1.2.1 uses the Furret notice described above.
- V1.1 introduced HTML updates. Current Windows installations use the package updater described above. In a standalone browser, download and open the new HTML file.
- Read [CHANGELOG.md](CHANGELOG.md) for the version history and [README.md](README.md) for setup and WikiLens instructions.

## New in V1.0

- **First visit** opens a 14-step tour for a new profile. Use Next, Back or the arrow keys. Skip or Esc closes it. Closing or finishing the tour leaves your team and timers unchanged. Existing profiles can open it from the toolbar.
- **Replay tutorial** sits next to the language switch. Choose **Ignore all help prompts** in the tutorial or Settings to hide automatic help and tips. Manual replay stays available. Timer preferences, errors and confirmations are independent.
- **Hunt preparation** now names earlier evolutions and the level where they learn risky moves. A learning route cannot confirm the moves of a particular wild encounter.
- **Windows** added a portable executable with the app embedded. Use the same Windows account to keep desktop settings.

## Companion tools

- **Pokémon finder** accepts comma-separated terms such as `Grass, Fighting, Spore, Atk >= 100`. Select **Utility Pokémon → Catcher** for False Swipe plus Spore. Remove either move to widen the results. Combine two types, an ability, moves, region, access and independent minimums and maximums. Select a stat heading to sort. **All entries** includes every recorded species and form. For ambiguous terms, use `move:Psychic` or `type:Psychic`.
- **Team planner** has a horizontal strip of species thumbnails. Filter by name or number and select a Pokémon. **Find a teammate** favors coverage for exposed weaknesses, especially 4× weaknesses. The suggestions use species types only.
- **Settings** includes the black, green and white Emerald theme and a seven-language selector. Use the language button in the toolbar to switch quickly.
- **Timers** starts with desktop alerts off. Enable them in Timers and grant browser permission. Keep the app open. Browser suspension, system settings or Do Not Disturb can delay or hide banners.
- **Wiki** lists items alphabetically. The species shortcut is gone from the Alphapedia reports tab. Long lists scroll directly.
- **Field guide → Unobtainable items** separates six event-restricted entries from items with no recorded source. This list is partial. Check [Shiny Wars](https://forums.pokemmo.com/index.php?/topic/198507-pokemmo-shiny-wars-2026/) and [expiry rules](https://forums.pokemmo.com/index.php?/topic/173051-changelog-pokemmo-holiday-special-2023/) for event restrictions.

## Uso en español

En Windows, pulsa **Panel → Jugar a PokeMMO** y elige el archivo **PokeMMO.exe** de la instalación local. Vuelve a pulsar **Jugar a PokeMMO** para abrir el juego. En **Ajustes → General** puedes cambiar el archivo u olvidar la ruta. Consulta **Aviso legal y preguntas frecuentes** para buscar respuestas en español.

En el primer inicio puedes elegir **Español** en el tutorial. Pulsa **Omitir** para cerrarlo. Puedes repetirlo junto al botón de idioma y activar **Omitir todos los avisos de ayuda** en Ajustes.

Selecciona **ES** en la barra superior o elige **Español** en los ajustes. En **Buscador Pokémon**, prueba `Planta, Lucha, Spore, Ataque >= 100`. Para buscar un capturador, selecciona **Pokémon de utilidad**. En **Planificador de equipo** puedes elegir compañeros que cubran debilidades. Las alertas de escritorio están desactivadas por defecto. Para recibirlas, actívalas en **Temporizadores** y mantén abierta la aplicación.

## Legal & FAQ

Open **Legal & FAQ** in the sidebar, Settings or the page footer. Search all 23 questions and answers, or expand a category. The page follows your display language and includes a privacy summary, review date, app version, **View Source Code** and links to the [PokeMMO Code of Conduct](https://pokemmo.com/en/code_of_conduct/) and [Terms of Service](https://pokemmo.com/en/tos/).

This independent fan project has no official affiliation or endorsement. Trademarks and artwork remain the property of their respective owners. No infringement is intended. U.S. law addresses [exclusive rights under 17 U.S.C. § 106](https://uscode.house.gov/us/usc/t17/s106/), [fair use under § 107](https://uscode.house.gov/us/usc/t17/s107/), and [confusing affiliation or sponsorship under 15 U.S.C. § 1125(a)](https://uscode.house.gov/us/usc/t15/s1125/). Fair use depends on the facts. Free distribution alone does not establish permission.

## Start here

For **PokePulse-Portable.zip**, extract it and double-click **PokePulse.exe**. The app and its data are embedded in the EXE. Follow the steps below for **PokePulse-Windows.zip**.

1. Extract the entire Windows ZIP into a folder you plan to keep.
2. Run **PokePulse.exe** with **PokePulse.html** beside it. The launcher opens its own window and supports optional Discord activity and verified Windows package updates. You can also open **PokePulse.html** directly in an up-to-date browser.
3. The launcher uses 127.0.0.1 on port 50665 and exits after five minutes without activity. If the port is busy, disable Start with PokeMMO in the older installation, close its windows and allow up to five minutes for the launcher to exit. If PokePulse is already running, opening its EXE again reopens the app. The Windows executables are unsigned.
4. From Dashboard, open Pokémon builds and select Garchomp. Pick a role and click a move to see learning routes. Use Evaluate to review your own moveset. Add a teammate to see shared weaknesses.
5. In Pokémon finder, enter “Who can learn False Swipe and Spore in Hoenn?” Open Breloom → How to get. Shroomish can evolve before it learns Spore. In this snapshot, hold evolution until level 40 to learn it naturally.
6. Use / or Ctrl+K to search inside PokePulse. On narrow windows, the menu is at the top left. Export a local backup from Settings before changing Windows accounts.

## Offline use and updates

Open **PokePulse.html** locally in a recent Edge or Chrome window. The HTML includes its own data, graphics and code for offline use. Export a local backup in Settings from the old copy before changing the file name or location. Open **PokePulse.html** in the same browser profile and restore the backup in Settings. Cached Alphapedia reports stay with the browser and file that saved them.

Use the palette button in the top bar to try 24 color themes, including Light, Cyberpunk, OLED and High contrast. Settings also controls compact mode and custom accents. Very dark or bright accents are adjusted on screen to preserve legibility.

## Wiki

- **Items** searches 2,214 distinct names. Try Leftovers, TM - False Swipe, Route 12, Meowth or a crafting ingredient. Combine a category, region and method. Click a method heading to expand the sources. Wild holds show possible carriers and encounter areas. A species link opens the main location guide. Field items can be one-time rewards. General TM counters and seasonal collections are leads. Check stock or eligibility in the client.
- **Coverage** includes 1,681 entries with at least one acquisition method or lead. Select Source unlisted for the remaining 533. Some names correspond to older games, unused data or time-limited releases. A GTL entry means that the item appeared on the public market on December 18, 2026. No price or availability is guaranteed. No part of the app reads inventory or performs purchases.
- **Bookmarks and notes** stay in this profile. Use the pin inside an item card, then the pin beside the filters to show bookmarked items. Choose Save note before switching entries. Settings backups include notes, bookmarks and preferences.
- **Lookup** covers manual wiki searches and visible names copied from WikiLens. The public article and Alphapedia links open online in a browser.
- **Alphapedia** requests each public notification channel only when you press Refresh reports. The service may return less than 24 hours of sightings. Times use your local clock. A cached sighting is never proof of an active spawn. The latest 36 messages per channel are kept in local storage where available. If a channel fails, older reports stay visible. Clear saved reports removes only that cache. Fresh reports require internet access. The only external destination for report requests is ntfy.pokemmotools.org, with credentials omitted. No team, game or personal search data is sent with a refresh.

## WikiLens

WikiLens.exe is optional. Open it beside the game in windowed mode, press Select visible name, then click the middle of a label or drag a tight rectangle around the text. Press Esc to cancel. The tool reads only that rectangle, on demand, using the local Windows OCR engine. It has no game hooks, automatic input, background scanning or capture history. It does not identify artwork alone. Protected fullscreen views, unusual scaling, tiny text, missing Windows OCR languages or decorative lettering can prevent recognition.

Review the result. Copy sends it to your clipboard for pasting into PokePulse. Search public wiki sends the displayed text to the public wiki via your default browser. This should contain only the label you intend to search. Close the helper when done. The wiki tab inside PokePulse supports manual searches, bookmarks, history and a pinned shortcut. Article links need internet access.

## Optional PokeMMO mod

Only PokePulse-Labels.zip is meant for Mod Management. The outer Windows archive is a program bundle. The small inner ZIP contains 74 original item icon files, including multiple regional IDs for some items. They cover 38 distinct item names. A colored top line identifies a stat or amount. The lower line identifies the effect. For herbs, the two lines show the boost and penalty. SPA means Special Attack, SPD means Special Defense and SPE means Speed.

Use Mod Management on the login screen, import PokePulse-Labels.zip, enable it and restart. Disable overlapping item packs first. If a label replaces an unexpected icon, disable PokePulse Labels and restart. No installation files are edited by this bundle. Archive integrity is verified. In-game rendering and current ID compatibility are untested. Verify inventory effects in the game before spending resources.

## Mod studio

The nine presets are starting points. Toggling a setting makes a custom profile. Save or reload the JSON configuration independently of the local backup. Item options generate original designs. Other options operate on your own input files, which you must reselect after reopening the tool. No companion artwork is exported to the game.

Select the parent directory containing sprites/battlesprites, sprites/itemicons or sprites/monstericons. Examples include 445-front-n.png, 445-back-s-f.gif, 1005.png and 445-0.png in their respective folders. Images must use the client's IDs and orientation conventions. Only PNG items, PNG party icons and PNG/GIF battle sprites are recognized. Duplicate paths and generated icon collisions stop the export. GIF files keep their existing frames with no added effects. PNG labels are baked into the image and may be visible outside combat. Test a small selection first. Reduce labels if they obscure too much of a sprite. A preset with no item labels requires compatible input images. Do not use overlapping packages simultaneously.

Advanced XML tools work on editable copies. Theme palette recolors matching constants in a compatible options.xml file. Use the result in a separate custom theme. English text overrides match only specific standalone greetings, prompts and nature names. Review and select replacements before saving a separate non-primary XML. They do not include story scripts, a complete theme or a dialogue pack. Leave the original files intact. Check your current client's supported theme and translation formats before using either experiment.

## Data and recommendations

The August 19, 2025 community snapshot has 649 numbered species, 18 additional forms, 559 moves, and 7,622 encounter rows. Some later content, changes and special encounters are missing. Illustrations of alternate forms use base-species art. Finder defaults to the snapshot’s availability flags. Locations include prior evolutions. A candidate may require evolution, a lure, breeding, special access or a move tutor. Early story is a conservative area shortlist for each region. Budget first favors low levels and ordinary encounter methods. Neither filter knows your badges, prices or route state. Natural phrases use a local vocabulary. Try short combinations such as “False Swipe + Spore”, “Stop explosions”, “Egg hatching”, “four HMs” or “Pay Day”.

38 manually selected builds cover 36 entries. Remaining plans are generated from stats, learned moves, type coverage and learning methods. Generated drafts can need editing, especially on support Pokémon. Check ability availability, move compatibility, costs, form, current ban lists and tier legality. Individual moves are checked against the snapshot, with special treatment for Sketch. Curated does not mean most used. Community sets links to StratDex and separate simulator usage statistics. These do not represent measured live PokeMMO usage.

The type chart uses Generation V interactions. Defensive coverage ignores active abilities, weather, items and changing types. Danger flags cover selected possible level-up moves only. Always check the actual encounter. The program never determines your opponent's private data.

## Tools

- Enter modifiers manually. Shiny odds assume independent encounters. Catch estimates use a Generation III/IV approximation. Special flags and server rounding can change results.
- The EV logger saves one plan per Pokédex entry. Edit values manually if multiple Pokémon of a species need different records. Per-battle gain uses the displayed inputs. Total allocations are capped at 510.
- The breeding estimate starts from one-perfect-IV parents. It assumes a binary tree and two braces per pairing. Include gender, nature and other costs yourself. The berry planner uses the archived harvest range and a user-selected watering reminder.
- GTL fees are editable examples. Check the in-game fee preview. Timers use your computer clock. They show in-app alerts while PokePulse remains open. Closing the app stops alerts until the next launch.

## Provenance and checks

The item update uses community tables for shops, field pickups, hidden items, events, NPCs, crafting and potential carriers. The item directory has a newer encounter snapshot than the base species guide. Duplicates and some aliases are consolidated. The tables are incomplete and occasionally disagree. Historical, regional and progress-dependent details can change.

- [PokeMMO Wiki Database, May 26, 2026](https://github.com/ThomasScottWhite/PokeMMO-Wiki-Database/tree/92375d6370a656da20f29da3c3750073b6ba963a)
- [MMOBreeder public market](https://mmobreeder.com/market) and [GTL access rules](https://support.pokemmo.com/knowledgebase/article/the-gtl-system)
- [Alphapedia notification guide](https://alpha.pokemmotools.org/help) by FlaProGmr and Lorddusk and [ntfy subscribe API](https://docs.ntfy.sh/subscribe/api/)
- [Vanity Index](https://forums.pokemmo.com/index.php?/topic/145375-pokemmo-vanity-index/), [TM catalog](https://forums.pokemmo.com/index.php?/topic/125060-tm-shop-locations-and-catalog/), [Item Dex](https://forums.pokemmo.com/index.php?/topic/111967-pokemmo-item-dex-2nd-edition/) and [berry farming](https://forums.pokemmo.com/index.php?/topic/62262-the-berry-farming-guide/)
- [Halloween 2026](https://forums.pokemmo.com/index.php?/topic/201445-changelog-halloween-2026/) and [Lunar New Year 2026](https://forums.pokemmo.com/index.php?/topic/196308-changelog-lunar-new-year-2026/)


Public community facts and item references from PokeMMO-Tools / pokemmo-data, snapshot 58b840b.
https://github.com/PokeMMO-Tools/pokemmo-data/tree/58b840b3014e2c2162c38c460cd4464589aa07af
The app icon uses [Ken Sugimori’s artwork of N from Pokémon Black and White](https://archives.bulbagarden.net/wiki/File:Black_White_N.png). Pokémon and its artwork belong to their respective rights holders.

Illustrations compiled by fanzeyi / pokemon.json. Pokémon and artwork belong to The Pokémon Company and respective owners. This is an unofficial, personal-use companion.
https://github.com/fanzeyi/pokemon.json
Open Settings → Sources & limits for forum guides. Online articles are maintained by their respective communities. The application does not authenticate with PokeMMO, access game memory, control gameplay, or read network traffic. No official approval is claimed.
https://pokemmo.com/en/code_of_conduct/
https://support.pokemmo.com/knowledgebase/article/how-to-use-mods-and-themes

Automated tests cover the database, builds, UI logic, help preferences, local backups, exported ZIPs, launcher responses and a synthetic Windows OCR example. Interactive checks covered the tutorial, language switching, search, type coverage, item filters and timer expiry. Live game compatibility, real screen capture and OS-level notification delivery require separate testing.

## Developer notes

Follow the steps in README.md. The standard build uses data.gz, catalog.gz and label-art.json and works offline. Optional data import scripts use the archives referenced in prepare.py and catalog.py. Running them is unnecessary for a normal build. The optional labels.ps1 script renders label-art.json from labels.json using Windows drawing APIs. The same C# source builds both launchers and WikiLens. The --check flag exercises synthetic OCR. The --check-page flag verifies the data served by the local launcher, keep-alive handling and rejection of unknown paths.
