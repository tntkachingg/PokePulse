# PokePulse V2.4 • Feature coverage

## V2.4 feature coverage

| Feature | Availability and limits |
| :--- | :--- |
| Team Vault | Save 60 teams per character, share PP-T1 codes, import supported Showdown sets and restore up to ten prior versions per team. |
| Team review | Check move sources, abilities, five ratings and BoxLens inventory. Tier bans and move combinations still need review. |
| DexLens | Filter Journey catch marks and plan up to five areas using the bundled encounter catalog. |
| RouteLens | Plan gym routes across five regions. Record wins in MarketLens and estimate income from your own times and costs. |
| TrainingLens | Estimate EV and experience targets. Check horde sizes, multipliers and access in game. |
| Session tools | Review BattleLens history, FarmLens profitability and Dashboard session recaps based on recorded activity. |
| Play PokeMMO | Windows desktop. The Dashboard and General settings open a file picker for a local PokeMMO.exe. A separate click starts the game. Change or forget the saved path per Windows user. Character backups exclude it. Start with PokeMMO is independent. |
| Legal & FAQ | All editions, seven languages. Includes 23 searchable answers, collapsible categories, a privacy summary, app version, review date, source link, game rules and legal references. |
| BattleLens tracking | Windows desktop. Save calibration and continue to confirmation, including after practice. The reader ignores older results in the initial scan, reports unrecognized text and retries temporary disconnections up to three times. |
| Verify installed version | Windows desktop. Rechecks the running version locally without a second download. Save and reload after confirmation or reopen the same installation if the launcher remains unavailable. |

## Live PokeMMO activity and story tracking

Open **Settings → General → Discord Rich Presence** in PokePulse.exe. All three new switches start off. These experimental readers use Windows text recognition on the verified game window only. No game hook, memory access, input automation or desktop capture is used. This is an independent tool. Check the game’s rules before use.

1. With the readers off, select **Local preview · 30s**. Keep one PokeMMO window open and unminimized. The preview ends after 30 seconds or when you leave Settings. It sends no game readings to Discord and saves no story activity.
2. For Discord, enable **Show PokePulse on Discord** and leave **Hide my current section** off. Choose **activity**, **location**, or both. Anyone who can see your activity may also see your shared location. **Stop reading** turns off all three readers. Regular Discord activity can still show your PokePulse section until you turn that off too.
3. For a private record, choose **Remember my last story activity locally**. This reads activity and location even with Discord off. It keeps one place ID, story step ID and time per PokePulse character, outside exports. Check **Dashboard** or **Journey** to return to a recognized gym, Elite Four challenge or the location of a pending story objective. Mark completed objectives yourself in Journey. Completed steps drop out of view. **Forget** removes the saved stop.
4. If your layout differs, use **Adjust reading areas**. Measure from the upper left of the game content in percentages. X and Y locate the corner, W and H are width and height. Select English or Spanish to match the installed Windows OCR language. Use a region hint for repeated route numbers. Return to Auto after changing regions.

Activity and location normally need two matching readings about two seconds apart. Shared scans use the active Lens language, interval and available crop space. Discord can take a few more seconds to refresh. The preview shows the proposed text. Check your Discord profile to confirm what others see. Only built-in activity and place labels can be sent. Unclear text falls back to Playing PokeMMO and an unavailable window clears game details. Text recognition can miss brief events or mistake similar screens. It cannot determine your exact movement, intent or quest progress.


## Version history and scope

Companion features run in PokePulse. An experimental export is a file for testing, with no promise of client compatibility. An entry marked partial covers only the named subset. This release does not implement the entire list.

V2.2.1 adds public GitHub reporting from the sidebar and local developer shortcuts in Settings. A report becomes public when its author submits it on GitHub. GitHub permissions control issue management.

V2.2 adds the x64 Windows WebView2 window, profile transfers, seven display languages, 61 tutorial chapters, 16 sound event controls and verified installer retries. See [README.md](README.md) for the one-time transfer from an older browser profile.

V2.1 adds five independently collapsible sidebar sections, saved per character and included in backups.

V2.0 adds Dashboard, character profiles, Journey, ShinyLens, BoxLens, BreedingLens, MarketLens, PulseVision and BattleLens strategy tools. See [README.md](README.md) for workflows and limits. The numbered table below retains the original feature list.

V2.0 also adds a regional location directory, nearby landmarks for Wiki items and optional Windows startup with PokeMMO. The watcher and the game-window reader have separate controls.

V1.3 added BattleLens, a practice battle, ThreatLens and damage estimates, optional Windows game-window reading and StratDex teammate suggestions. Window reading is experimental. See [README.md](README.md) for supported inputs and limitations.

V1.2.1 introduced the PokePulse name and an icon of N from Pokémon Black and White. With update alerts on, the app checks at every launch and daily while open. Its first check waits for the tutorial to finish or close. The Furret notice above **Check for updates** stays visible until the update is installed.

On Windows, the launcher selects the matching ZIP, verifies the download, replaces the required files and restarts on the same local address when automatic installation is on. V1.2 and earlier need a one-time download from the renamed repository. See [README.md](README.md) for the migration steps.

V1.2 added last-page restore and separate EV and IV grades across all 667 entries. The Windows launcher supports opt-in Discord Rich Presence with section, elapsed time and the app icon. Browser-only users can use both grading and page restore.

V1.1 added Back navigation, daily in-app release alerts, manual checks, direct downloads and verified Windows app and data updates. The launcher and optional helper binaries are distributed in the Windows ZIPs. See CHANGELOG.md for details.

V1.0 added a first-use tutorial in English and Spanish. Replay it beside the language switch. The tutorial and Settings offer a persistent option to hide automatic help and guidance while keeping manual replay, warnings and timer alerts available. Hunt preparation distinguishes eight additional level-up routes through earlier evolutions from moves learned by the current form. These are possible learning routes, not verified wild movesets.

| IDs | Delivery | What you can use |
|---|---|---|
| 001–006 | Companion and experimental export | Types, 2× and 4× weaknesses, ½× and ¼× resistances and immunities. PNG labels require supplied images. |
| 007–008 | Companion and experimental export | Base Speed and base total. |
| 009–011 | Partial | Ability slots and selected immunities. Hidden slots do not establish availability. |
| 012 | Companion | Full chart with dual-type selection. |
| 013 | Partial | Resize supplied battle PNGs, including shiny-only input folders. No separate GIF scaling. |
| 014–015 | Experimental export | Star and luminous border for supplied shiny PNGs. |
| 016 | Open | No continuous sparkle animation generator. |
| 017–018 | Partial | High-contrast star and configurable color. No new shiny palettes. |
| 019–026 | Partial | Level-up risk categories and preparation suggestions under Matchups and Locations. Optional generic risk marker on PNGs. |
| 027–029 | Companion and experimental export | EV amounts, stats, color-coded investment and optional PNG yields. |
| 030–032 | Partial | EV berry, vitamin and brace labels plus item references. No complete equipment overhaul. |
| 033–034 | Companion | EV routes by stat and region, horde entries and location search. |
| 035–038 | Partial | Egg groups, gender ratios and genderless labels. No universal unbreedable classification. Optional party icon tags. |
| 039–040 | Experimental export | Braces with matching stat colors and abbreviations. |
| 041–043 | Companion and experimental export | All nature effects, neutral labels, nature herb icons and matching English string overrides. |
| 044–046 | Partial | Consistent companion illustrations. Supplied party PNGs accepted. No universal PC clipping or sizing corrections. |
| 047–050 | Partial | Reference item art and ball-use text with selected multipliers. No complete high-resolution replacement art pack. |
| 051–055 | Partial | Healing, PP, status text, and TM/HM type and damage category. Generated labels for matched items. |
| 056–059 | Companion | Item descriptions, evolution links where recorded, berry effects and growth times. |
| 060–064 | Partial | Repel step labels, fossil mappings and search for key, held and consumable items. No exhaustive redesigned game icons. |
| 065–067 | Partial | Wild holder lookup, optional item tags and Thief search. No live values or claims of current value. |
| 068–070 | Partial | Seed flavors, crop windows and user-set reminders. No moisture simulation. |
| 071–072 | Partial | Example Kanto circuit, gym recommendations, wild items and farming routes. All-region rerun routes remain open. |
| 073–078 | Partial | Import front and back PNG and GIF, scale PNGs and add labels. No bundled battle art, automatic positioning, GIF editing or horde-specific layout. |
| 079–082 | Partial | Consistent companion images, optional supplied party labels, shiny star and border. No full in-game art replacement. |
| 083–086 | Companion and experimental export | 24 themes including Emerald, Midnight, Light, Cyberpunk, OLED and High contrast. Optional recolor of compatible theme options. |
| 087–094 | Partial | Original companion icons, stat bars, fonts, highlights, item views and responsive navigation. Full game HUD, tracker and mobile control alterations remain open. |
| 095 | Open | No adjustable game transparency. |
| 096 | Companion | Theme and accent controls. |
| 097–100 | Partial | Narrow opt-in text matching in a supplied English string file. No automatic regional dialogue replacement. |
| 101–103 | Partial | Item effects, some ability hints, move stats and descriptions with wiki links. No full replacement of in-game text. |
| 104–108 | Companion | Archived evolution rules, trade, friendship, time, move and location conditions. Some unusual conditions have generic labels. |
| 109–110 | Partial | Breeding cost and generation-by-generation pairing counts. No full parent-by-parent genetic solver. |
| 111–112 | Companion | EV calculator and manual capped log. |
| 113–117 | Companion | Berry ranges and manual watering, harvest, gym and Elite Four timers. Desktop alerts require opt-in and browser permission. Keep the companion open. |
| 118–122 | Companion | Profit, configurable GTL fee, estimated catch and shiny probabilities, team defense. |
| 123–124 | Companion | Evolution and area indexes, encounter data and farming references. |
| 125–128 | Partial | Select module options and merge resource folders with path and generated icon collision checks. No automated merging of third-party mods. |
| 129–131 | Partial | Compact mode, PNG label selection, shiny highlight, star and border. No arbitrary animation effects. |
| 132 | Partial | PNG pixel scaling only. |
| 133–136 | Partial | Save and load configuration, nine presets plus custom, generate ZIP, check supported names, sizes, basic formats and collisions. In-game validation pending. |
| 137 | Partial | Optional separate Windows Wiki Lens for click or drag OCR. No in-client hooks or artwork recognition. |
| 138–141 | Companion | Manual query, suggestions, recent searches and bookmarks. |
| 142 | Partial | Offline item directory, local summary cards, bookmarks, notes, live links and cached Alphapedia reports. External articles require internet. |
| 143–146 | Partial | Open browser, navigate local history, pin a shortcut, pin the separate Lens window and configure in-app search key. No global key listener. |
| 147 | Companion | Suggested sets across all 667 entries. Generated drafts require review. |
| 148 | Partial | Links to external StratDex sets and simulator statistics. No locally measured popularity. |
| 149–155 | Companion | Story, practical and budget options, nature, ability, item, EV and IV suggestions. Quality varies by species. |
| 156–158 | Partial | Alternative moves, move purposes or category notes, and defensive synergy suggestions. |
| 159–160 | Companion | Manual move review and side-by-side comparison. |
| 161–165 | Partial | Rule-based phrases, purposes, single or combined moves, and ability filters. No general language model. |
| 166–168 | Companion | Two types, move combinations, ability, region and all six stat ranges. Sortable results and a Utility Pokémon catcher preset. |
| 169–171 | Partial | Early-story shortlist, standard encounter mode and budget ranking by access proxies. No badge-by-badge routing or price feed. |
| 172–174 | Companion | Ranked results with species, location, method, levels, rarity and recorded conditions. |
| 175–176 | Partial | Encounter and evolution steps including prior forms. No turn-by-turn map navigation. |
| 177–179 | Partial | 2,214 item records, of which 1,681 have sources or leads, including shops, rewards, wild encounters and trading. 533 have no listed method. Prices and tutor listings are partial. |
| 180 | Companion | Alternative Pokémon in ranked finder results. |
