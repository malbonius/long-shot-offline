# Long Shot – The Dice Game · 0.6.0

A private, offline race table for one person playing two to four hands. All hands are human controlled. The original component scans belong to their respective rights holders. Keep the artwork private unless you have permission to publish it. A private repository does not by itself guarantee a private Pages site.

## Updating from 0.5.1

This ZIP contains only new and changed files. Make sure your working copy is at v0.5.1. Export any current race as a backup. Extract the update into the repository root, merging folders and replacing matching files. Keep every other file in place. No build or save conversion is needed. The storage key and save format (3) are unchanged.

### Changes in 0.6.0

- **Horse market** opens all eight cards. Filter by availability or by player. Available horses are unowned and still running. Gold buttons show the purchases or sales the current hand can make now. A cash shortfall appears if the current offer is too expensive.
- Tap a card, a horse on the track, a numbered position or the horse shortcut beside the turn controls. The enlarged card shows its name, set, owner, position and live secondary movement. The table shows each hand’s bet, helmet and jersey. Use the arrows to browse the other horses.
- **Buying and selling** opens a preview first. Check the cost, any toll and the balance after payment. Press the gold button inside the card to confirm. A purchase ability resolves afterwards. The same view offers eligible bets, wilds, helmets, jerseys and other horse choices. These actions take effect on selection.
- **Owned horses** appear below the course on wider screens and below the sheet on phones. Open another player’s sheet to inspect their cards in read-only mode. The numbered seat colours match the lines under owned horses on the position strip. After scoring, the market shows final ownership.
- **Secondary movement** is shown on the cards themselves. Tap a highlighted space on the card during a jersey or erasure choice. The separate numbered buttons are still available. Marks are drawn from the saved race, so adding, erasing, undoing or reloading a mark updates every view.
- The market uses the same legal choices as the player sheet. Purchase prices, timing, powers and save format are unchanged. Browsing and filtering do not use an action or an undo step.

### Previous releases

| Version | Main changes |
| --- | --- |
| 0.5.1 | Barn set with eight new names and powers on Blank artwork, including half-price purchases, the second-horse toll, resale and a fixed horse die. |
| 0.5.0 | Interactive scanned player sheets, highlighted actions, live secondary marks, enlarged views, starting cards and automatic scoring. |
| 0.4.0 | Scanned Golden Fields board, animated horse tokens, die faces, speed controls, board enlargement, live positions and finishing order. |
| 0.3.0 | Core rules audit, scanned starting cards, ordered simultaneous moves, legal wild choices and recovery, concession checks, itemised bet returns and tiebreak explanations. See [RULES.md](RULES.md). |
| 0.2.0 | Separated the rules engine, interface and storage. Added action cancellation, movement logs, versioned saves and regression tests. |
| 0.1.0 | First playable build with two to four hands, seven markets, eight Track Events, practice setup, manual and seeded dice, scoring, undo and offline play. |

## Project structure

| Location | Responsibility |
| --- | --- |
| data/ | Set codes, starting deals, secondary marks, odds and die faces |
| engine/ | Race creation, movement, rounds, command validation, decisions and scoring |
| actions/ | Legal choices, player actions and concessions |
| abilities/ | Separate market files for ability decisions, alternative actions and scoring modifiers |
| events/ | Track Event rules and decisions |
| storage/ | Save validation and compatibility |
| ui/ | Screens, controls, import and export, styles |
| cards/ and deals/ | 56 scanned horse cards and eight starting cards. ui/barn.js renders another eight cards from the Blank scans |
| assets/ | Player sheet, race board, transparent horses and die faces |
| game.js | Browser controller, undo history and autosave |
| test.cjs | Headless tests using Node.js |

The browser loads ordinary scripts in index.html order so that file URLs work. Keep sw.js in sync when adding files. The engine entry points are LongShot.createRace(options), LongShot.view(state) and LongShot.transition(state, command). Generate commands from the current view each time. The transition returns a new state. Queue entries contain data only, and child effects resolve before their siblings. Common trigger timing is handled in actions/ and engine/rounds.js.

## Roadmap

Next come horse ability checks (0.7.0), Track Event checks (0.8.0), responsive layout refinement (0.10.0) and the stable release (1.0.0).

## GitHub Desktop

1. Open the existing v0.5.1 repository and choose Show in Explorer.
2. Copy the contents of the update directly into the folder containing index.html. Merge directories and replace matching files. Leave your .git folder intact.
3. Review the files in GitHub Desktop, commit and push. No build process or runtime dependencies are needed.
4. To play locally, open index.html in a browser. For an installable version on your devices, serve the repository root over HTTPS on a host you control. If using GitHub Pages with appropriate visibility and permissions, select the deployment branch and /(root). The site uses relative paths.
5. On each device, open the hosted address online once and reload when prompted. Check for v0.6.0 at the top and “Ready offline” at the bottom. In Brave on Android use the browser menu to install or add to the home screen. Check that the race opens in aeroplane mode. The local file version does not install a service worker.

## Updates and saves

Export before replacing files. For releases, change the versions in sw.js, data/game.js and index.html. Add any new assets to the cache list. Push the updated files, open online, then reload after the update notice. A local file copy needs replacing manually. The cache and autosave are separate. Browser storage can be cleared or unavailable, particularly with local files. Export and Load transfer JSON saves between devices. Starting another race replaces the current autosave. The last 80 undo steps are included in saves. No account, external requests or cloud sync are used during play.

## Playing

- Choose a set or select each horse separately. The set names follow the scan folders. Apple is the base set containing Too Lucky. Blank contains printed abilities. Tap a card to enlarge it. Select starting cards by number in left-to-right scan order, or leave them random.
- Track Events are optional. Draw two or choose any pair. Set lucky numbers or the mud space before starting. Player 1 rolls first. The starting player rotates each round.
- On round one, Practice setup can give horses to specific players and change track positions. This bypasses purchase costs and purchase triggers. Use a normal purchase to test a When Bought ability.
- Roll, or set both dice manually. Automatic dice use the race seed and round number. The movement die has one 1, three 2s and two 3s. Manual overrides leave later rolls unchanged. Replay after scoring repeats the deal, events, practice positions and seed. Repeat manual overrides separately.
- Space 0 (start) and 15 (last space) share the printed sector behind the blue line. The strip distinguishes them. Space 12 is past the red line and 16 finishes. Tap a horse for live secondary marks. The original scan stays intact underneath any live marks.
- Tap a player to check their public sheet. Concession rows run A–D and columns 1–4. Actions apply immediately. Undo reverses decisions and rolls. The log shows the most recent decision first.
- Everyone takes an action in the final round. The highest total wins, with best owned finishing position resolving ties. A remaining tie is shared.

## Rulings and limits

This release implements the supplied multiplayer rules, eight horse markets and eight Track Events. It excludes the separate Roland Wright solo opponent. The scans do not resolve every interaction.

- Line Your Pockets allows a free bet of $1–$3. Triple Scoop costs $3 split across three different eligible horses. Purple Rein offers a standard paid bet. Bet adjustments do not wrap between 1 and 8.
- Multiple triggers are prompted in a fixed order. Replacement effects and extra bets do not recursively produce another full action. Some beneficial discounts apply automatically. Scoring effects apply automatically, including the printed penalties. Cash and bets cannot drop below zero.
- Narrow Track gives one extra step per landing. New Concession bonuses are shared and paired movements or bets use distinct horses. Only the player-sheet bonuses can be restored. Mixed-set timing and unusual combinations still need tabletop comparison.

### Barn rulings

The second-horse toll is compulsory when the buyer goes from owning one horse to two. A free horse from a concession waives the bank price only. The $2 toll is never discounted and must be affordable upfront. Inventory Check marks the remaining jersey if only one is empty. Kick the Tires is available until the first horse finishes. Numbers Game fixes the next round’s horse die at 1 while the movement die still rolls. Practice assignments bypass purchase abilities.

## Checks

Run `node test.cjs` with modern Node.js. The test uses built-in modules, checks all 64 card views, purchases, ownership, artwork, player sheet targets, track layout and movement order, runs 20 core rules scenarios, 12 Barn scenarios and earlier regression checks, then simulates 450 races. Simulation checks termination and numeric consistency. It cannot certify every card ruling.
