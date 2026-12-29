# Long Shot – The Dice Game · 0.3.0

A private, offline race table for one person playing two to four hands. All hands are human controlled. The original component scans belong to their respective rights holders. Keep the artwork private unless you have permission to publish it. A private repository does not by itself guarantee a private Pages site.

## Updating from 0.1.0 or 0.2.0

Extract the complete ZIP into the existing repository, replacing matching files and keeping all new folders. Commit and push. Reopen online and reload once the update is ready. Check for v0.3.0 in the header before disconnecting. No build is needed. The storage key is unchanged. Exporting the current game first gives you a backup, particularly if changing browser, address or standalone filename.

### Changes in 0.3.0

- Pick a starting card from the eight scanned originals, or keep the deal random. Assigned cards are unavailable to other hands. The original deal is visible on each player’s sheet.
- Movement affecting several horses now waits for all selections and resolves from lowest number to highest. The primary die movement stays first.
- Only valid numbers are offered for a wild. Recover one spent wild in place of a normal action, as shown on the player aid.
- Concession rewards that need a target are filtered for eligibility. A double completion shows that two rewards are due.
- The final standings show individual bet returns and explain tied results. See [RULES.md](RULES.md) for the rulings and examples.
- Saves use format 3. Older exports and their undo history remain readable. Use the same or a newer release to load new exports.

### Earlier versions

0.1.0 introduced two to four hands, all seven markets and eight Track Events. 0.2.0 separated the engine and interface, added cancellation for unfinished actions and introduced versioned saves. Undo steps back one decision. Cancel action returns to the start of the unfinished action, preserving the roll.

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
| cards/ and deals/ | 56 horse cards and eight starting cards optimised for offline use |
| game.js | Browser controller, undo history and autosave |
| test.cjs | Headless tests using Node.js |

The browser loads ordinary scripts in index.html order so that file URLs work. Keep sw.js in sync when adding files. The engine entry points are LongShot.createRace(options), LongShot.view(state) and LongShot.transition(state, command). Generate commands from the current view each time. The transition returns a new state. Queue entries contain data only, and child effects resolve before their siblings. Common trigger timing is handled in actions/ and engine/rounds.js.

## Roadmap

The next release, 0.4.0, focuses on the original race board, horse tokens and dice. Later phases cover interactive player sheets (0.5.0), the horse market and ownership (0.6.0), horse ability checks (0.7.0), Track Event checks (0.8.0), responsive layout refinement (0.10.0) and the stable release (1.0.0). The strategy analysis phase has been removed. Existing practice controls remain available.

## GitHub Desktop

1. Create a local repository or open your existing repository and choose Show in Explorer.
2. Extract the contents of the ZIP directly into that folder. Keep index.html, game.js, sw.js and cards/ together at the top level. Leave your .git folder intact.
3. Review the files in GitHub Desktop, commit and push. No build process or runtime dependencies are needed.
4. To play locally, open index.html in a browser. For an installable version on your devices, serve the repository root over HTTPS on a host you control. If using GitHub Pages with appropriate visibility and permissions, select the deployment branch and /(root). The site uses relative paths.
5. On each device, open the hosted address online once and wait for “Ready offline” at the bottom. In Brave on Android use the browser menu to install or add to the home screen. Check that the race opens in aeroplane mode. The local file version does not install a service worker.

## Updates and saves

Export before replacing files. For releases, change the versions in sw.js, data/game.js and index.html. Add any new assets to the cache list. Push the updated files, open online, then reload after the update notice. A local file copy needs replacing manually. The cache and autosave are separate. Browser storage can be cleared or unavailable, particularly with local files. Export and Load transfer JSON saves between devices. Starting another race replaces the current autosave. The last 80 undo steps are included in saves. No account, external requests or cloud sync are used during play.

## Playing

- Choose a set or select each horse separately. The set names follow the scan folders. Apple is the base set containing Too Lucky. Blank contains printed abilities. Tap a card to enlarge it. Select starting cards by number in left-to-right scan order, or leave them random.
- Track Events are optional. Draw two or choose any pair. Set lucky numbers or the mud space before starting. Player 1 rolls first. The starting player rotates each round.
- On round one, Practice setup can give horses to specific players and change track positions. This bypasses purchase costs and purchase triggers. Use a normal purchase to test a When Bought ability.
- Roll, or set both dice manually. Automatic dice use the race seed and round number. The movement die has one 1, three 2s and two 3s. Manual overrides leave later rolls unchanged. Replay after scoring repeats the deal, events, practice positions and seed. Repeat manual overrides separately.
- The track is straightened into eight lanes. Space 0 is behind the blue line, 12 is beyond the red line and 16 finishes. Tap a lane number for live secondary marks. The scanned image itself always shows the original printing.
- Tap a player to check their public sheet. Concession rows run A–D and columns 1–4. Actions apply immediately. Undo reverses decisions and rolls. The log shows the most recent decision first.
- Everyone takes an action in the final round. The highest total wins, with best owned finishing position resolving ties. A remaining tie is shared.

## Rulings and limits

This release implements the supplied multiplayer rules, seven horse markets and eight Track Events. It excludes the separate Roland Wright solo opponent. The scans do not resolve every interaction.

- Line Your Pockets allows a free bet of $1–$3. Triple Scoop costs $3 split across three different eligible horses. Purple Rein offers a standard paid bet. Bet adjustments do not wrap between 1 and 8.
- Multiple triggers are prompted in a fixed order. Replacement effects and extra bets do not recursively produce another full action. Some beneficial discounts apply automatically. Scoring effects apply automatically, including the printed penalties. Cash and bets cannot drop below zero.
- Narrow Track gives one extra step per landing. New Concession bonuses are shared and paired movements or bets use distinct horses. Only the player-sheet bonuses can be restored. Mixed-set timing and unusual combinations still need tabletop comparison.

## Checks

Run `node test.cjs` with modern Node.js. The test uses built-in modules, checks the card files, runs 20 targeted scenarios plus earlier regression checks and simulates 360 races. Simulation checks termination and numeric consistency. It cannot certify every card ruling.
