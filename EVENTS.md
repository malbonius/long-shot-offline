# Track Events · 0.9.4

The mini-expansion has eight cards. Its rules card specifies two face-up events for the race. Choose **Draw two**, pick a pair yourself, or leave events off. Selecting a third card replaces the earlier selection. Set the mud space and lucky numbers before starting. Replay keeps those choices and clears used bonuses.

The app uses the original [event sheet](assets/track-events.jpg). Tap either card below the track to read it. During a concession decision, **Enlarge** opens just the shared grid with larger targets. The buttons underneath give the same choices in words.

## What changes during the race

| Event | When it applies | How to play |
| --- | --- | --- |
| Jockey Convention | Each time a hand completes a helmet and jersey pair | Take $5 immediately or circle the pair. Only circled pairs score, at $7 each. Both choices still count as completing a set for horse powers. |
| Off the Menu | Setup | Both personal backwards movement bonuses are crossed out for all hands. These spaces stay closed even if Favorite Snack restores another bonus. Shared bonuses are unaffected. |
| Lucky Number | Setup and horse die rolls | Choose 1–8 for each hand. Several hands may choose the same number. Each match earns $1 even if the matching horse has finished. Roland’s extra target die also counts. |
| New Concession | Earn a row or column bonus | Use an unclaimed space on the shared card in place of a personal bonus. The mark stays on the card for everyone. |
| Bank Grand Opening | A hand’s action | Take the amount on the movement die in cash, from the card or the action buttons. The amount is independent of the distance actually travelled. |
| Narrow Track | A horse lands with two or more other horses | Advance one additional space. The event can carry a horse across the finish, including after player movement. Only the first three horses can finish. |
| Muddy Track | Setup and movement | Place the pit on space 3–11, before the red line. A horse moving through the pit stops there in either direction. A later move may leave the pit normally. |
| The Comeback Kid | Before moving the horse rolled | If that horse is last or tied for last, add one space to its move. This may take it across the finish. Secondary movement gets no extra space from this event. |

## New Concession

Number the printed slots left to right on the top row, then the lower row. The two copies of each repeated bonus are separate. A cross means the table has used that slot. A shaded slot is unavailable for the current choice. Open the detailed list for the reason.

| Slot | Reward | Conditions |
| --- | --- | --- |
| 1 | Gain $9 | This is separate from the personal $7 bonuses for Silver Spoon and Jack Pot. |
| 2 and 6 | Move one horse back two spaces and another forward two | Select both before either moves. The lower horse number moves first. |
| 3 and 7 | Free $2 and $1 bets | Choose two distinct eligible horses. Helmets lift the red-line restriction. Finished horses remain ineligible. |
| 4 | Pay $3 for a helmet and a jersey | Both actions must be possible. They can go on the same horse. Resolve their usual marks, powers and set rewards. |
| 5 | Advance three horses one space each | Choose three different running horses. They move in numerical order. |
| 8 | Pay $2 for two jerseys | Two different jerseys and at least one free secondary mark on each matching card are needed. Resolve each jersey in turn. |

Complete a row and a column with one mark to earn two choices. Resolve one fully before picking the next. **Cancel action** during a pending choice restores the original sheet, horse positions, cash and shared card. **Undo** goes back one decision.

## Rulings on overlapping effects

These are the app’s interpretations of the supplied event sheet, mini-expansion instructions, horse cards and main rulebook pp. 7–12. The components do not give an explicit priority for every combination.

- **Solo target die** pays Lucky Number on a match because that card refers to each roll of the horse die. The Comeback Kid requires a roll for movement. A target die cannot trigger that event, another move, secondary movement or another turn. This is the app’s interpretation of the combined rules.
- **Numbers Game** sets the horse die to 1 without a roll. Lucky Number and The Comeback Kid sit out that round. The movement die still rolls. Horse #1 and its secondary marks resolve as usual. A manual roll counts as a roll, and a wild only changes one hand’s action number.
- **Muddy Track with Narrow Track** gives priority to the compulsory stop at the pit. A horse landing there stays there even if two horses are already present. A separate move, including a self-mark, can move it again.
- **Narrow Track** grants at most one extra step per move. The horse must actually change space. A backwards move can trigger a forward step. The numbered positions at the start and end of the lap are distinct even though the printed board uses the same sector.
- **Shared bonuses** belong to the whole table. Favorite Snack restores personal slots only. Off the Menu applies to the two printed personal bonuses only. Receding Mare Line and Donut Dollie can extend shared moves, with distances chosen separately for each horse.
- **Jockey Convention** replaces ordinary set scoring. Inventory Check can create two pairs, each with a separate choice. A pair taken as cash still rules out the no-set award from Laundry Day.

## Checks

Run `node test.cjs`. [The focused event tests](tests/events.cjs) check 20 scenarios including roll timing, setup constraints, every shared slot, scoring, ownership, cancellation and pending saves. The 450 simulated races include all 28 event pairs with all eight full markets and a mixed market, plus races with events switched off. They check that play finishes, saves remain valid and scoring totals reconcile. They do not exhaust every possible action sequence.
