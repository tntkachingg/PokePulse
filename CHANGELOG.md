# PokePulse changelog

## [V2.4](https://github.com/tntkachingg/PokePulse/releases/tag/V2.4) — December 28, 2026

- Added a team source checker, five team ratings, inventory matching, folders and revision history in Team Vault.
- Added DexLens, RouteLens and TrainingLens to the Lens Gallery.
- Fixed team order after a revision restore, hidden ability classification, single-encounter EV recommendations, multilingual search, tab navigation and save-failure messages.
- Improved how separate windows preserve team edits, gym wins, timers and market records.

- **Team Vault** in Team planner saves up to 60 named teams per character. PP-T1 codes contain the ordered species, levels, items, abilities, natures, moves, EVs and IVs. They exclude local names and notes. Codes work offline. Anyone with the code can read the sets. The checksum detects copying errors. Basic Showdown text also works for supported sets.
- **Development plans** start with Plan build in Team planner. Review where to catch the Pokémon, track its target set and costs in BoxLens, then use BreedingLens to estimate a route. If you have a priced route for the same target, you can apply its cost to that plan.
- **Battle analytics** in BattleLens → History summarizes recorded matches. Filter by mode or lineup to compare outcomes, opposing Pokémon and first faints. Win rate counts decided matches only.
- **FarmLens** in MarketLens → Farming compares net earnings per hour and estimates time to a goal. Mark completed runs to include them in session totals. Leave estimates unchecked.
- **Session recap** opens when you end a play session on the Dashboard. It summarizes recorded progress and transactions during the session. Missing activity cannot be reconstructed.

## [V2.3](https://github.com/tntkachingg/PokePulse/releases/tag/V2.3) — December 19, 2026

### Windows game launcher and help

- Choose **Play PokeMMO** on the Dashboard or in General settings. Select your local **PokeMMO.exe** using the Windows file picker, then choose **Play PokeMMO** again to launch the game. Change or forget the saved path on this PC at any time. **Start with PokeMMO** remains a separate option.
- Open **Legal & FAQ** in any of seven languages. Search 23 questions and answers, expand categories and check the privacy summary, source code, review date, game rules and legal references.

### Tracking and updates

- **Lens Gallery** replaces Workshops and now includes BattleLens. The sidebar keeps the previous collapse preference.
- The game reader recognizes the alternate M in some PokeMMO window titles. Idle connections no longer block other local requests.

- **BattleLens** can save calibration and continue to the tracking prompt. Starting from a practice or completed battle now takes you through battle setup and confirmation. The reader skips stale results on its first scan, retries temporary connection failures and explains when it cannot recognize battle text.
- **Verify installed version** checks the running launcher after an interrupted restart without requesting another download. Save your work and choose **Reload now** once the update is confirmed.

### Live activity and story tracking

- Try a 30-second local preview in Settings before sharing game details on Discord.
- Choose Discord activity and location separately. The Windows launcher accepts named activities and 445 built-in places. Ambiguous routes stay hidden until a region is clear.
- Save one private story stop per character in Dashboard and Journey. Review progress manually and forget the stop whenever you want.
- Adjust the reading areas for your layout. The reader reuses BattleLens and PulseVision scans and drops stale details when the game becomes unreadable.

## [V2.2.1](https://github.com/tntkachingg/PokePulse/releases/tag/V2.2.1) — December 19, 2026

### Maintenance and reporting

- **Report a bug** below Settings opens a public [GitHub issue](https://github.com/tntkachingg/PokePulse/issues) draft with your version and selected section. Review and submit on GitHub. Logs, screenshots and profile data stay on your device.
- Added a per-window **Developer key** at the bottom of General settings. Select Clemont in the upper right to open the issue lists or lock the window. GitHub permissions are unchanged.
- Fixed rollback after launcher replacement, rejection of the wrong Windows edition and retry behavior when a file is locked. Automatic installation now rechecks preferences changed in another window.
- Protected recovery snapshots and custom sound clips during overlapping writes. Transfers preserve training data and tutorial progress. Minimized windows stop interface sounds when muted.
- Corrected BattleLens switch readings, fainted actions, partial HP calculations, copied moves, mid-battle PP and replay details.
- Fixed ShinyLens undo and interrupted scans, stale PulseVision drafts, MarketLens valuation validation, BoxLens edits after restore and invalid breeder rows.
- Fixed late Discord activity after disabling presence, keyboard search wraparound, Locations tab history and Journey focus.

## [V2.2](https://github.com/tntkachingg/PokePulse/releases/tag/V2.2) · December 18, 2026

- PokePulse.exe opens its own WebView2 desktop window on x64 Windows. Use **Settings → General → Import previous profiles** to move existing data once. **Open transfer page** recovers an older browser installation.
- **Settings → Sounds** offers 16 event controls, seven effects, custom clips, volume, mute and preview per character.
- Added Brazilian Portuguese, French, German, Italian and Simplified Chinese to the English and Spanish interface.
- Added a 14-step introduction and chapter selection for every Lens guide and PulseVision. The standalone WikiLens window also has a short walkthrough.
- Fixed repeat downloads after a file lock and stale update panels. The Windows updater verifies the running version before installing and offers a reload when another window has already finished.
- Preserved custom label ZIPs and unrelated changes from other windows. Fixed recovery of default configurations, incorrect import success messages and translation of custom Journey notes.
- For a stuck V2.1 updater, export your backup first, close the old installation, extract the new ZIP and import your profiles. See the [migration instructions](README.md#move-existing-characters-once).

## [V2.1](https://github.com/tntkachingg/PokePulse/releases/tag/V2.1) · December 18, 2026

- Collapse or expand Trainer, Explore, Workshops, Resources and Toolkit independently with a click, Enter or Space. The current page stays open.
- Each character remembers the layout across launches and backups. A highlighted heading marks the current page when its links are hidden.
- Settings and Check for updates remain available. In Spanish, Workshops is now **Talleres** and Toolkit remains **Herramientas**.

## [V2.0](https://github.com/tntkachingg/PokePulse/releases/tag/V2.0) · December 18, 2026

- Customize **Dashboard**, track daily goals, log play sessions, switch character profiles and restore recent automatic backups.
- Choose **Plan route** from a location to open **Journey**. Follow regional connections and ferry links, mark progress and save stops.
- Count singles and mixed hordes in **ShinyLens**. Track PP, berry costs, charm time and estimated odds.
- Review party text and training plans in **BoxLens**, compare breeding steps in **BreedingLens** and record prices, inventory and profit in **MarketLens**.
- Try **PulseVision** with pasted text. Optional Windows window reading is experimental. Check readings against the game, especially for shiny encounters.
- Try the new **BattleLens** strategy and review tools. Estimates depend on the moves, abilities and stats you supply.

- Find routes, cities, caves and other landmarks in **Locations**, **Ctrl + K** or Wiki lookup. Browse nearby places and filter local Pokémon and items.
- See the surrounding area beside specific item sources in the Wiki. Select a location to explore it, then return with **Back**.
- Windows can start PokePulse automatically alongside PokeMMO. Opt in under **Settings → Start with PokeMMO**. Opening BattleLens is optional and leaves screen reading off.

## [V1.3](https://github.com/tntkachingg/PokePulse/releases/tag/V1.3) · December 18, 2026

- Team planner suggests partners from PokeMMO StratDex alongside type coverage and shared weaknesses.
- Live battle highlights the opponent with the highest estimated team damage, the teammate most at risk and a potential response. Select a move to open Damage.
- Added BattleLens below Team planner, with a bilingual tutorial and a practice battle.
- Added opt-in PokeMMO window reading for Windows, manual logging, PP ranges, field counters, wild encounter estimates and local battle history.
- Added ThreatLens, a matchup grid, damage and stat estimates, a separate simulator and a detachable summary.
- Unknown BattleLens opponents start with 0 EVs, 0 IVs and a neutral nature. In singles, direct hits paired with HP loss refine opponent stat estimates for damage, ThreatLens and KO chances. Damage shows the ranges, lets you reset them and can apply exact HP observations for supported moves. Estimates clear when the battle ends or a new one starts and stay out of saved summaries.
- Added a brief, dismissible changelog after a verified upgrade and refreshed the Furret update prompt.

## [V1.2.1](https://github.com/tntkachingg/PokePulse/releases/tag/V1.2.1) · December 18, 2026

- Renamed the companion and repository to PokePulse. The app, Windows executables, browser tab and Discord Rich Presence use the new icon of N from Pokémon Black and White.
- With alerts on, update checks run at every launch and daily while open. The first check waits for the tutorial to finish or close. The Furret notice above **Check for updates** stays visible until the newer release is installed.
- Windows can now install the matching full or portable ZIP in place after detecting a stable update. Switch to manual installation in Settings if you prefer.
- The updater verifies the download, stages the required files and keeps rollback copies during replacement. Existing optional tools update only when present.
- The launcher restarts in the background on the same local address. Save your work and reload when ready. Browser data, backups and unrelated files stay in place.
- The updater in V1.2 and earlier cannot follow the repository rename. Download a new Windows ZIP once, extract it and run **PokePulse.exe** under the same Windows account and browser profile. For standalone HTML, export a backup from the old file and restore it in **PokePulse.html**.

## [V1.2](https://github.com/tntkachingg/PokePulse/releases/tag/V1.2) · December 18, 2026

- Reopen the last page, including the selected Pokémon, tab and build. Disable this in Settings.
- Grade EVs against a build and IVs against individual targets. Save each separately and carry the values in a backup.
- Optionally show the Mega Alakazam icon, elapsed time and current section in Discord Rich Presence on Windows. Activity sharing is off by default.
- Added English and Spanish controls and checks for page restore, grading and local Discord communication.

**Windows upgrade** — Extract a V1.2 Windows ZIP to get the Discord-capable launcher. Updating only the HTML brings page restore and grading to the old launcher.

## [V1.1](https://github.com/tntkachingg/PokePulse/releases/tag/V1.1) · December 18, 2026

### Navigation

- Added **Back** beside the global search bar. Return to the previous page, Pokémon, tab or filtered results without undoing saved team changes.
- Kept Wiki lookup history separate from the main Back button.

### Updates

- Added **Check for updates** to the sidebar and Settings in English and Spanish.
- Added an in-app banner for new and returning users with an older version. Checks run after the first tutorial and daily while open. Dismiss a single version or turn off automatic checks in Settings.
- Added **Install update and reload** to the Windows launcher. It checks the latest stable release and the SHA-256 hash before activating an updated app and database. The bundled version remains available if the cache is unreadable.
- Added direct downloads for the browser edition and both Windows ZIPs. Use the ZIPs to replace the launcher or optional tools.

### Documentation

- Included a program overview, WikiLens walkthrough and changelog at the top level of both Windows ZIPs.

**Upgrading from V1.0** — Download V1.1 once to get the new controls. Export a backup in Settings first if you are changing browsers, profiles or file locations.

## [V1.0](https://github.com/tntkachingg/PokePulse/releases/tag/V1.0) · December 18, 2026

- First public release with a portable Windows app, standalone HTML and optional WikiLens helper.
- Included a Pokédex, build suggestions, filtered search, team planning, item Wiki, calculators and timers.
- Added an English and Spanish tutorial with replay, skip and a setting to hide help prompts.
- Identified eight additional level-up warnings originating from earlier evolutions.
