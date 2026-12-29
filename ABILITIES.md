# Horse powers · 0.9.4

This is a guide to how the app resolves the 64 cards. The sources are the supplied card scans, the Barn photograph and the printed rulebook, particularly pp. 7–12. The two-character references match the engine and the individual cases in [tests/abilities.cjs](tests/abilities.cjs). Run `node test.cjs` from the repository root.

## Trying a power

Choose a set or mix one horse of each number. For a roll, action or scoring effect, assign the card to a hand in Practice setup, set positions and use the manual dice. To see a purchase effect, leave the card in the market and buy it during play. Undo steps back one decision. Cancel action reverses the action and all its unfinished choices. Start-of-turn effects resolved before the action are kept.

Only owned cards are active. A wild changes the action number and cannot create a die trigger. A helmet allows bets past the red line, including free bets. Finished horses are never eligible for a bet. Movement from a horse power stops at the last space before the finish under ordinary rules.

## Apple

| Card | Timing | Effect |
| --- | --- | --- |
| A1 Chain Reaction | Complete a column | Mark any available concession. Resolve any further lines it completes. |
| A2 Too Lucky | Start of turn on 2 | Take $2 before choosing an action. |
| A3 Scatter Shot | Alternative concession | Mark a circle one number below or above the action number. |
| A4 Early Bird Special | Bet | A stake on a horse with no existing bet can be free. |
| A5 Charley Horse | Complete a row | Move one running horse back one space. |
| A6 Miracle Worker | Purchase | Choose a concession, helmet or jersey and resolve it normally. |
| A7 Better Safe Than Sorry | Scoring | Add $2 per distinct horse with a positive bet. |
| A8 Nitro Nellie | Helmet | Advance the marked horse one space. |

## Fence

| Card | Timing | Effect |
| --- | --- | --- |
| F1 Row Your Boat | Complete a row | Gain $2. |
| F2 Make It Rain | Purchase | Choose odd or even. Each eligible horse in that group receives a free $1 bet. |
| F3 Cook the Books | Alternative bet | Place a free $1 bet on any eligible horse. |
| F4 Mint Condition | Helmet | Pay $1 or $2 for a bet of that amount on the matching unfinished horse. The new helmet allows betting past the line. |
| F5 Bottom Dollar | Scoring | Add the stake again for each unfinished horse past the line. |
| F6 Dirty Laundry | Alternative jersey | Choose a horse you have a stake on and mark its secondary bar. |
| F7 Cheer Up Buttercup | Bet on a horse in last place | Advance it three spaces. Ties count. |
| F8 Donut Dollie | Movement bonus | Choose an extra space in the same direction for each target. |

## Trophy

| Card | Timing | Effect |
| --- | --- | --- |
| T1 Golden Corral | Scoring | Gain $10 for owning at least three horses. |
| T2 Pie in the Sky | Scoring | Lose $10 if #2 did not finish. Its printed purchase cost is $4. |
| T3 Show Me the Money | Scoring | Gain $10 if you own the third finisher. |
| T4 Dance Card | Scoring | Each player gains $4 per horse they own marked on #4. |
| T5 Marks the Spot | Scoring | Gain $1 per current mark on #5, including printed marks still present. |
| T6 Lone Ranger | Scoring | Gain $2 per horse with just a helmet or just a jersey on your sheet, regardless of ownership. A complete pair earns the usual set award instead. |
| T7 Bread Line | Scoring | Gain $3 per full horizontal concession row. |
| T8 Great Appreciation | Finish | If #8 finishes, each winning purse increases by $10. The breakdown identifies this amount in the Purse column. |

## Jockey

| Card | Timing | Effect |
| --- | --- | --- |
| H1 Rocket Boots | Helmet | Before the red line, advance the marked horse one space. |
| H2 Favorite Snack | Complete a set | Restore one used personal concession bonus by slot. |
| H3 Spur of the Moment | Complete a set | Advance the matching horse two spaces. |
| H4 Into Thin Air | Alternative jersey | Erase one current secondary mark on the action horse. Printed marks can be erased. |
| H5 Laundry Day | Scoring | Gain $10 if you have no complete sets. |
| H6 Photo Finish | Helmet | Gain $2 if the horse is past the red line and still running. |
| H7 Sticky Fingers | Jersey | Take up to $2 from the opposing owner of the card you marked. |
| H8 Product Placement | Complete a set | Place a free $2 bet on the matching horse if eligible. |

## Boot

| Card | Timing | Effect |
| --- | --- | --- |
| B1 Bettor Butter | Alternative bet | Bet on the number immediately below the action number. |
| B2 Lemonade Stan | Alternative concession | Erase a marked circle matching the action number. |
| B3 Triple Scoop | Alternative bet | Pay $3 for $1 on the action horse and $1 on each of two other eligible horses. |
| B4 Double Crosser | Jersey | Add a second, distinct mark to the same secondary bar if space remains. |
| B5 Fancy Hat | Bet | Gain $1 if you have that horse’s helmet. |
| B6 Partner in Crime | Purchase | Advance #6 and another running horse two spaces each. |
| B7 Fair Play | Start of turn on 7 | Advance one running horse outside the lead two spaces. Joint leaders are excluded. |
| B8 Magic Hate Ball | Start of turn on 8 | Each other hand loses up to $2. |

## Hot Dog

| Card | Timing | Effect |
| --- | --- | --- |
| D1 Out of Alignment | Complete a line | Gain $1 per completed row or column. |
| D2 Silver Spoon | Choose a $7 bonus | Upgrade the payout to $9. |
| D3 Receding Mare Line | Backwards bonus | Choose one more space backwards for each target. |
| D4 Three Four Five | Free $3 bonus | Upgrade the free stake to $5. |
| D5 Five Leaf Clover | Complete a row | Restore one spent wild. |
| D6 Equestrian Inception | Free horse bonus | Gain $6 only when that bonus acquires #6 itself. |
| D7 Jack Pot | Mark the last $7 bonus | Gain another $7 when all three personal cash slots are marked. |
| D8 You Bettor, You Bet | Complete a line | Remove one entire stake and gain its value in cash. |

## Ticket

| Card | Timing | Effect |
| --- | --- | --- |
| L1 Strung Along | Alternative bet | Stake $1 and advance the same horse one space. |
| L2 Dollar Menu | Bet on a horse in last place | Pay $1 to place $4. Ties count. |
| L3 Pay It Forward | $3 bet on a shared space | Advance all horses that shared the space when you bet by one. |
| L4 Flex Your Quads | Bet and scoring | Raise the action horse’s stake limit to $4. Lose $4 per unfinished horse with a positive bet at scoring. |
| L5 The Sting | $3 bet on a horse in last place | Move every running leader at the time of the bet back one space. Ties count at either end. |
| L6 Night Mare | After betting | Pay for another $1–$3 bet on #8. Reduce each opponent’s stake there by $1, down to zero. |
| L7 Line Your Pockets | Complete a line | Place a free $1–$3 bet on the horse matching the last circle. |
| L8 Purple Rein | Complete a set | Pay for a $1–$3 bet on the matching horse. |

## Barn

| Card | Timing | Effect |
| --- | --- | --- |
| R1 Numbers Game | Purchase | Fix next round’s horse die at 1. Roll the movement die as usual. |
| R2 Half Off Sale | Purchase | Buy an available horse for half its bank price and resolve its purchase power. |
| R3 Loosey Goosey | Purchase | Restore up to two spent wilds. |
| R4 Clip ’N Save | Purchase | Gain $2 per horse you now own, including #4. |
| R5 Tollbooth Tina | Opponent buys a second horse | Collect $2 before the bank price is paid. |
| R6 Kick the Tires | Alternative action | Sell #6 for its printed price before the first finish. |
| R7 Inventory Check | Purchase | Mark two available jerseys, or the last one if only one remains. Resolve completed sets without performing jersey actions. |
| R8 Capital Gains | Start of turn on 8 | Gain $1 per horse you own. |

## Interpretations and limits

The following are app rulings where the components leave room for interpretation. They are covered by examples in the tests or retained from earlier releases. They have not been independently confirmed by the publisher.

- **Dollar Menu** shows a $4 wager and gives a $1 price. The app allows this specific bet even without Flex Your Quads. A general $4 wager on a horse outside last place still requires Flex Your Quads. Where both prices are legal you can choose either.
- **Line Your Pockets** leaves a gap after “free” in the supplied scan. The app uses the usual $1–$3 range. Purple Rein uses a paid bet. Triple Scoop costs $3 in total. Added bets do not start a fresh chain of bet actions. Alternative actions cannot be nested. Adjusting a number past 1 or 8 never wraps round.
- **Combined movement** allows both backwards modifiers on a single bonus, including shared bonuses. For a two-horse −2 bonus, each target can move 2, 3 or 4 spaces back. Target selection precedes movement in horse-number order. An old save that only recorded part of a group uses the surviving information and current positions.
- **Timing** follows a fixed prompt order. Child effects resolve before the next pending effect. Completing a row and column gives two bonuses. A bet’s position tests use the moment of the bet. For example, advancing a last-placed horse with Cheer Up Buttercup cannot make it a new target for The Sting.
- **Ownership and scoring** use automatic printed penalties, global awards and the second-horse toll. A free acquisition waives the bank’s price. The buyer must still be able to pay the toll before any refund. Cash and stakes cannot fall below zero. Scoring is calculated from the current sheet, so opening a completed older save can show corrected totals. Completed actions are never replayed.

The 64 individual checks and selected combinations cover representative cases. See [the event guide](EVENTS.md) for the eight Track Events and how they interact with horse powers.
