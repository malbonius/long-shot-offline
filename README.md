# Long Shot – The Dice Game · 0.9.2

A private, offline race table for one person playing two to four hands. All hands are human controlled. The original component scans belong to their respective rights holders. Keep the artwork private unless you have permission to publish it. A private repository does not by itself guarantee a private Pages site.

## Updating from 0.9.1

Export your current race as a backup. Extract the update ZIP into your v0.9.1 repository root. Merge folders, replace matching files and leave everything else in place. The update contains only changed and new files. No build or save conversion is needed. The storage key and save format (3) are unchanged.

### Changes in 0.9.2

- The outgoing hand stays on screen after each turn on phones, tablets and desktops. The sheet shows the actual marks, with amber outlines around changes. The summary shows the player’s name, cash and what changed. A changed secondary movement strip appears below the sheet.
- Select **Next player**, **Next round** or **Show scores** when ready. The controls are at the bottom on phones and at the top on wider screens. The completed sheet is read-only. **Undo** reverses the last decision as usual.
- Use **After each turn** below the player sheet to choose **Wait for Next** (default), a two- or four-second review, or **Switch immediately**. During a timed review, use **Pause** to keep the sheet visible or advance straight away. The browser remembers this setting separately from the phone’s **Show turn** delay after horse movement.
- Multi-step actions highlight changes as you go. The review appears once all choices are resolved and includes the changes from the whole action. Any resulting movement animation follows the review.
- The game saves the action immediately. Closing or reloading during a review resumes at the next decision or the results. Advancing past a review takes no extra undo step.

### Previous releases

| Version | Main changes |
| --- | --- |
| 0.9.1 | Added Slow horse movement, a configurable mobile track pause, dark mode and both offline player aids. Grouped the horse sets into Base and Expansions. |
| 0.9.0 | Responsive setup and race layouts, phone shortcuts, side-by-side tablet play, Actions menu, board and sheet zoom controls and itemised phone scores. |
| 0.8.0 | [All eight Track Events](EVENTS.md) reviewed. Added interactive event scans, shared bonuses, lucky numbers and circled pairs. Corrected fixed-die triggers, mud and narrow-track movement. Added tests for all 28 pairs. |
| 0.7.0 | [All 64 horse powers](ABILITIES.md) reviewed. Corrected payouts, free acquisitions, movement and mixed-market timing. Added named prompts and itemised scoring. |
| 0.6.1 | Renamed Blank to Ticket and Horse to Jockey. Added the printed Ticket and Barn symbols without duplicating scans. |
| 0.6.0 | Interactive horse market, ownership filters, purchase and sale previews, player holdings and live secondary movement marks. |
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
| cards/ and deals/ | 56 scanned horse cards and eight starting cards. ui/barn.js renders another eight cards from the Ticket scans, with set symbols supplied by ui/board.js |
| assets/ | Player sheet, both player aids, race board, transparent horses, die faces and the original Track Event card sheet |
| game.js | Browser controller, undo history and autosave |
| test.cjs | Headless tests using Node.js |

The browser loads ordinary scripts in index.html order so that file URLs work. Keep sw.js in sync when adding files. The engine entry points are LongShot.createRace(options), LongShot.view(state) and LongShot.transition(state, command). Generate commands from the current view each time. The transition returns a new state. Queue entries contain data only, and child effects resolve before their siblings. Common trigger timing is handled in actions/ and engine/rounds.js.

## Roadmap

The next milestone is the stable release (1.0.0), following playtesting and final checks of offline updates, saves and device layouts.

## GitHub Desktop

1. Open the existing v0.9.1 repository and choose Show in Explorer.
2. Copy the contents of the update directly into the folder containing index.html. Merge directories and replace matching files. Leave your .git folder intact.
3. Review the files in GitHub Desktop, commit and push. No build process or runtime dependencies are needed.
4. To play locally, open index.html in a browser. For an installable version on your devices, serve the repository root over HTTPS on a host you control. If using GitHub Pages with appropriate visibility and permissions, select the deployment branch and /(root). The site uses relative paths.
5. On each device, open the hosted address online once and reload when prompted. Check for v0.9.2 at the top and “Ready offline” at the bottom. In Brave on Android use the browser menu to install or add to the home screen. Check that the race opens in aeroplane mode. The local file version does not install a service worker.

## Updates and saves

Export before replacing files. For releases, change the versions in sw.js, data/game.js and index.html. Add any new assets to the cache list. Push the updated files, open online, then reload after the update notice. A local file copy needs replacing manually. The cache and autosave are separate. Browser storage can be cleared or unavailable, particularly with local files. Export and Load transfer JSON saves between devices. Starting another race replaces the current autosave. The last 80 undo steps are included in saves. No account, external requests or cloud sync are used during play.

## Playing

- Choose a set or select each horse separately. Apple is the base set containing Too Lucky. Ticket and Barn share horse illustrations and have distinct names, powers and symbols. Tap a card to enlarge it. Select starting cards by number in left-to-right scan order, or leave them random.
- Track Events are optional. Draw two or choose any pair. Set lucky numbers or the mud space before starting. Player 1 rolls first. The starting player rotates each round.
- On round one, Practice setup can give horses to specific players and change track positions. This bypasses purchase costs and purchase triggers. Use a normal purchase to test a When Bought ability.
- Roll, or set both dice manually. Automatic dice use the race seed and round number. The movement die has one 1, three 2s and two 3s. Manual overrides leave later rolls unchanged. Replay after scoring repeats the deal, events, practice positions and seed. Repeat manual overrides separately.
- Space 0 (start) and 15 (last space) share the printed sector behind the blue line. The strip distinguishes them. Space 12 is past the red line and 16 finishes. Tap a horse for live secondary marks. The original scan stays intact underneath any live marks.
- Tap a player to check their public sheet. Concession rows run A–D and columns 1–4. Actions apply immediately. Undo reverses decisions and rolls. The log shows the most recent decision first.
- Everyone takes an action in the final round. The highest total wins, with best owned finishing position resolving ties. A remaining tie is shared.

## Rulings and limits

This release implements the supplied multiplayer rules, eight horse markets and eight Track Events. It excludes the separate Roland Wright solo opponent. The scans do not resolve every interaction.

- Line Your Pockets allows a free bet of $1–$3. Triple Scoop costs $3 split across three different eligible horses. Purple Rein offers a standard paid bet. Bet adjustments do not wrap between 1 and 8.
- Multiple triggers are prompted in a fixed order. Replacement effects and extra bets do not recursively produce another full action. Scoring effects apply automatically, including the printed penalties. Cash and bets cannot drop below zero.
- Narrow Track gives one extra step per landing. New Concession bonuses are shared and paired movements or bets use distinct horses. Only the player-sheet bonuses can be restored. See [EVENTS.md](EVENTS.md) for the event combinations and examples.

### Barn rulings

The second-horse toll is compulsory when the buyer goes from owning one horse to two. A free horse from a concession waives the bank price only. The $2 toll is never discounted and must be affordable upfront. Inventory Check marks the remaining jersey if only one is empty. Kick the Tires is available until the first horse finishes. Numbers Game fixes the next round’s horse die at 1 while the movement die still rolls. Practice assignments bypass purchase abilities.

## Checks

Run `node test.cjs` with modern Node.js. The test uses built-in modules, checks all 64 card views, purchases, ownership, artwork, player sheet targets, Actions menu, track layout and movement order, runs 64 individual power checks, mixed markets, 20 core rules scenarios, 12 Barn scenarios, 20 Track Event scenarios and earlier regression checks, then simulates 450 races. The simulations include 300 races with events and 150 without. They check termination, save validity, score totals and the allocation of each card effect to the purse or Cards column. Tests verify the implemented rulings. Some combinations require interpretation.
