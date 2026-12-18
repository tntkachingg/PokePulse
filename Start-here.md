# Project 065 V1.2 • PokeMMO companion for Windows

**Project 065 is free.** There is no paid edition or activation fee. If someone charged you to access the program, you were scammed. Keep your receipt and contact your payment provider.

## Upgrade from V1.1 or earlier

In your old window, use **Settings → Export local backup** first. Open V1.2 and use **Settings → Restore Project 065 backup** if your saved data is missing. Import replaces the lists and preferences in the open copy. Desktop timer alerts stay off until you opt in. Files, profiles and different addresses can have separate storage. This update recognizes v0.2, v0.3, V1.0 and V1.1 backups and existing data at the same browser address.

## New in V1.2

- **Last page** opens your most recent section, including the Pokémon, tab and selected build. Turn this off under **Settings → On startup**. The Back history is still limited to the current session.
- **EV & IV grades** on each Pokémon page compares EVs with the selected plan and IVs with your own targets. Each side has its own save button. EVs are shared with the training log. Pick an IV target of 0 or 31, or skip a stat. See [README.md](README.md) for scoring.
- **Discord Rich Presence** requires the new Windows launcher. Extract the V1.2 ZIP even if you already updated the app data. Sign in to desktop Discord and enable sharing in Settings. Project 065 uses local Discord communication to display the icon, section and elapsed time. Discord controls visibility. This opt-in stays on this device and is excluded from backups.

## New in V1.1

- Use **Back** beside the search bar to retrace pages, species, tabs and filters. The Wiki also has separate lookup controls.
- **Check for updates** in the sidebar or Settings checks the latest stable release. By default an in-app banner alerts you to newer versions after first use and daily while open. Turn automatic checks off in **Settings → Updates**. You can dismiss any one version.
- The Windows launcher lets you install the new app and its data in place. It verifies the downloaded HTML before switching. For a launcher or WikiLens upgrade, download the Windows ZIP from the same panel. In a standalone browser, download and open the new HTML file.
- Read [CHANGELOG.md](CHANGELOG.md) for the version history and [README.md](README.md) for setup and WikiLens instructions.

## New in V1.0

- **First visit** opens a five-step tour for a new browser profile. Use Next, Back or the arrow keys. Skip or Esc closes it. Closing or finishing the tour leaves your team and timers unchanged. Existing profiles can open it from the toolbar.
- **Replay tutorial** sits next to the language switch. Choose **Ignore all help prompts** in the tutorial or Settings to hide automatic help and tips. Manual replay stays available. Timer preferences, errors and confirmations are independent.
- **Hunt preparation** now names earlier evolutions and the level where they learn risky moves. A learning route cannot confirm the moves of a particular wild encounter.
- **Windows** includes a portable executable with an embedded app and a Mega Alakazam icon. Use the same browser profile to keep local settings.

## Companion tools

- **Pokémon finder** accepts comma-separated terms such as `Grass, Fighting, Spore, Atk >= 100`. Select **Utility Pokémon → Catcher** for False Swipe plus Spore. Remove either move to widen the results. Combine two types, an ability, moves, region, access and independent minimums and maximums. Select a stat heading to sort. **All entries** includes every recorded species and form. For ambiguous terms, use `move:Psychic` or `type:Psychic`.
- **Team planner** has a horizontal strip of species thumbnails. Filter by name or number and select a Pokémon. **Find a teammate** favors coverage for exposed weaknesses, especially 4× weaknesses. The suggestions use species types only.
- **Settings** includes the black, green and white Emerald theme and a language selector. Use ES or EN in the toolbar to switch quickly. Spanish covers the interface. Game data, names, reports, external pages, the optional Wiki Lens and some guides remain in English.
- **Timers** starts with desktop alerts off. Enable them in Timers and grant browser permission. Keep the app open. Browser suspension, system settings or Do Not Disturb can delay or hide banners.
- **Wiki** lists items alphabetically. The species shortcut is gone from the Alphapedia reports tab. Long lists scroll directly.
- **Field guide → Unobtainable items** separates six event-restricted entries from items with no recorded source. This list is partial. Check [Shiny Wars](https://forums.pokemmo.com/index.php?/topic/198507-pokemmo-shiny-wars-2026/) and [expiry rules](https://forums.pokemmo.com/index.php?/topic/173051-changelog-pokemmo-holiday-special-2023/) for event restrictions.

## Uso en español

En el primer inicio puedes elegir **Español** en el tutorial. Pulsa **Omitir** para cerrarlo. Puedes repetirlo junto al botón de idioma y activar **Omitir todos los avisos de ayuda** en Ajustes.

Selecciona **ES** en la barra superior o elige **Español** en los ajustes. En **Buscador Pokémon**, prueba `Planta, Lucha, Spore, Ataque >= 100`. Para buscar un capturador, selecciona **Pokémon de utilidad**. En **Planificador de equipo** puedes elegir compañeros que cubran debilidades. Las alertas de escritorio están desactivadas por defecto. Para recibirlas, actívalas en **Temporizadores** y mantén abierta la aplicación.

## Free use and rights

This independent fan project has no official affiliation or endorsement. Trademarks and artwork remain the property of their respective owners. No infringement is intended. U.S. law addresses [exclusive rights under 17 U.S.C. § 106](https://uscode.house.gov/us/usc/t17/s106/), [fair use under § 107](https://uscode.house.gov/us/usc/t17/s107/), and [confusing affiliation or sponsorship under 15 U.S.C. § 1125(a)](https://uscode.house.gov/us/usc/t15/s1125/). Fair use depends on the facts. Free distribution alone does not establish permission.

## Start here

For the portable ZIP, extract it and double-click Project065.exe. Only the optional tools need their own files. Follow the steps below for the full Windows ZIP.

1. Extract the entire Windows ZIP into a folder you plan to keep.
2. Open Project065.html in a current Microsoft Edge or Google Chrome window. The Pokédex, illustrations, plans, timers and calculators are embedded. The file is around 20 MB. Do not paste the code into a console.
3. For desktop notifications, open Project065.exe. It opens the bundled page locally in Edge app mode or your default browser. The launcher uses 127.0.0.1 on port 50665. It serves the app and handles keep-alive, optional Discord activity and user-requested app updates. It exits after five minutes without activity. If an older launcher is still using that port, close it and wait up to five minutes. Opening the V1.1 launcher again while it is running reopens the app. Both executables are unsigned local builds. The standalone HTML works without running either of them.
4. Project 065 opens on Garchomp. Pick a role and click a move to see learning routes. Use Evaluate to review your own moveset. Add a teammate to see shared weaknesses.
5. In Pokémon finder, enter “Who can learn False Swipe and Spore in Hoenn?” Open Breloom → How to get. Shroomish can evolve before it learns Spore. In this snapshot, hold evolution until level 40 to learn it naturally.
6. Use / or Ctrl+K to search inside Project 065. On narrow windows, the menu is at the top left. Saved lists, evaluated moves, timers, preferences, saved IV targets and EV training logs use local browser storage. Keep your file path and browser profile stable. Export a backup from Settings before moving files, switching profiles or clearing browser storage.

## Offline use and updates

Open Project065.html locally in a recent Edge or Chrome window. No server, installer or internet connection is needed for a cold start. The HTML includes its own data, graphics and code. The game still needs its normal connection. If you are upgrading, export a backup from your old copy first. Use the same browser profile and restore the backup in Settings if your local data does not follow the new file path. Reports saved in the preview do not transfer to another browser or file.

Use the palette button in the top bar to try 24 color themes, including Light, Cyberpunk, OLED and High contrast. Settings also controls compact mode and custom accents. Very dark or bright accents are adjusted on screen to preserve legibility.

## Wiki

- **Items** searches 2,214 distinct names. Try Leftovers, TM - False Swipe, Route 12, Meowth or a crafting ingredient. Combine a category, region and method. Click a method heading to expand the sources. Wild holds show possible carriers and encounter areas. A species link opens the main location guide. Field items can be one-time rewards. General TM counters and seasonal collections are leads. Check stock or eligibility in the client.
- **Coverage** includes 1,681 entries with at least one acquisition method or lead. Select Source unlisted for the remaining 533. Some names correspond to older games, unused data or time-limited releases. A GTL entry means that the item appeared on the public market on December 18, 2026. No price or availability is guaranteed. No part of the app reads inventory or performs purchases.
- **Bookmarks and notes** live in this browser. Use the pin inside an item card, then the pin beside the filters to show bookmarked items. Choose Save note before switching entries. Settings backups include notes, bookmarks and preferences.
- **Lookup** covers manual wiki searches and visible names copied from WikiLens. The public article and Alphapedia links open online in a browser.
- **Alphapedia** requests each public notification channel only when you press Refresh reports. The service may return less than 24 hours of sightings. Times use your local clock. A cached sighting is never proof of an active spawn. The latest 36 messages per channel are kept in local storage where available. If a channel fails, older reports stay visible. Clear saved reports removes only that cache. Fresh reports require internet access. The only external destination for report requests is ntfy.pokemmotools.org, with credentials omitted. No team, game or personal search data is sent with a refresh.

## WikiLens

WikiLens.exe is optional. Open it beside the game in windowed mode, press Select visible name, then click the middle of a label or drag a tight rectangle around the text. Press Esc to cancel. The tool reads only that rectangle, on demand, using the local Windows OCR engine. It has no game hooks, automatic input, background scanning or capture history. It does not identify artwork alone. Protected fullscreen views, unusual scaling, tiny text, missing Windows OCR languages or decorative lettering can prevent recognition.

Review the result. Copy sends it to your clipboard for pasting into Project 065. Search public wiki sends the displayed text to the public wiki via your default browser. This should contain only the label you intend to search. Close the helper when done. The wiki tab inside Project 065 supports manual searches, bookmarks, history and a pinned shortcut. Article links need internet access.

## Optional PokeMMO mod

Only Project065-Labels.zip is meant for Mod Management. The outer Windows archive is a program bundle. The small inner ZIP contains 74 original item icon files, including multiple regional IDs for some items. They cover 38 distinct item names. A colored top line identifies a stat or amount. The lower line identifies the effect. For herbs, the two lines show the boost and penalty. SPA means Special Attack, SPD means Special Defense and SPE means Speed.

Use Mod Management on the login screen, import Project065-Labels.zip, enable it and restart. Disable overlapping item packs first. If a label replaces an unexpected icon, disable Project 065 Labels and restart. No installation files are edited by this bundle. Archive integrity is verified. In-game rendering and current ID compatibility are untested. Verify inventory effects in the game before spending resources.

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
- GTL fees are editable examples. Check the in-game fee preview. Timers use your computer clock. They show in-app alerts while Project 065 remains open. Closing the app stops alerts until the next launch.

## Provenance and checks

The item update uses community tables for shops, field pickups, hidden items, events, NPCs, crafting and potential carriers. The item directory has a newer encounter snapshot than the base species guide. Duplicates and some aliases are consolidated. The tables are incomplete and occasionally disagree. Historical, regional and progress-dependent details can change.

- [PokeMMO Wiki Database, May 26, 2026](https://github.com/ThomasScottWhite/PokeMMO-Wiki-Database/tree/92375d6370a656da20f29da3c3750073b6ba963a)
- [MMOBreeder public market](https://mmobreeder.com/market) and [GTL access rules](https://support.pokemmo.com/knowledgebase/article/the-gtl-system)
- [Alphapedia notification guide](https://alpha.pokemmotools.org/help) by FlaProGmr and Lorddusk and [ntfy subscribe API](https://docs.ntfy.sh/subscribe/api/)
- [Vanity Index](https://forums.pokemmo.com/index.php?/topic/145375-pokemmo-vanity-index/), [TM catalog](https://forums.pokemmo.com/index.php?/topic/125060-tm-shop-locations-and-catalog/), [Item Dex](https://forums.pokemmo.com/index.php?/topic/111967-pokemmo-item-dex-2nd-edition/) and [berry farming](https://forums.pokemmo.com/index.php?/topic/62262-the-berry-farming-guide/)
- [Halloween 2026](https://forums.pokemmo.com/index.php?/topic/201445-changelog-halloween-2026/) and [Lunar New Year 2026](https://forums.pokemmo.com/index.php?/topic/196308-changelog-lunar-new-year-2026/)


Public community facts and item references from PokeMMO-Tools / pokemmo-data, snapshot 58b840b.
https://github.com/PokeMMO-Tools/pokemmo-data/tree/58b840b3014e2c2162c38c460cd4464589aa07af
Mega Alakazam icon artwork via PokeAPI. Artwork belongs to its respective owners.
https://github.com/PokeAPI/sprites/blob/master/sprites/pokemon/other/official-artwork/10037.png

Illustrations compiled by fanzeyi / pokemon.json. Pokémon and artwork belong to The Pokémon Company and respective owners. This is an unofficial, personal-use companion.
https://github.com/fanzeyi/pokemon.json
Open Settings → Sources & limits for forum guides. Online articles are maintained by their respective communities. The application does not authenticate with PokeMMO, access game memory, control gameplay, or read network traffic. No official approval is claimed.
https://pokemmo.com/en/code_of_conduct/
https://support.pokemmo.com/knowledgebase/article/how-to-use-mods-and-themes

Automated tests cover the database, builds, UI logic, help preferences, local backups, exported ZIPs, launcher responses and a synthetic Windows OCR example. Interactive checks covered the tutorial, language switching, search, type coverage, item filters and timer expiry. Live game compatibility, real screen capture and OS-level notification delivery require separate testing.

## Developer notes

Follow the steps in README.md. The standard build uses data.gz, catalog.gz and label-art.json and works offline. Optional data import scripts use the archives referenced in prepare.py and catalog.py. Running them is unnecessary for a normal build. The optional labels.ps1 script renders label-art.json from labels.json using Windows drawing APIs. The same C# source builds both launchers and WikiLens. The --check flag exercises synthetic OCR. The --check-page flag verifies the data served by the local launcher, keep-alive handling and rejection of unknown paths.
