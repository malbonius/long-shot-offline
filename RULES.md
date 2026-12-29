# Core rules review · v0.9.4

Sources are the supplied rulebook (printed page numbers), two player aids, race board, starting cards, dice and player sheet. The targeted checks are in tests/core.cjs. They supplement the full-race simulations. Each rule below is for ordinary play unless an event or owned horse changes it.

| Source | Behaviour checked |
| --- | --- |
| Setup, pp. 1–2 | Deal distinct cards, copy four marks and two stakes per player and start with $12 cash. Seat one is the initial roller in the app. |
| Board and cards, pp. 3–4 | Position 0 is the staging space. Spaces 1–15 go round the track, 12 is the first past the red line and 16 counts as crossing the finish. |
| Player sheet and round, pp. 5–6 | The movement die uses the six faces 1, 2, 2, 2, 3, 3. The rolled horse moves before any secondary step. |
| Movement, pp. 7–8 | Resolve marked horses by number, including a self-mark. A finished horse stays put but its card still drives secondary movement. Multiple simultaneous targets are selected before moving them in numerical order. Ordinary player movement stops at 0 or 15. |
| Wilds, p. 9 and first player aid | Substitute a number for one action only. A wild cannot create a roll trigger or be used to pass by picking a number with no available action. Recovery takes the full action and restores one spent wild. |
| Concessions, p. 9 and second player aid | Each row and column completed earns one reward. Resolve the first reward and its effects before the next selection. A free horse triggers purchase effects. Free bets follow ordinary eligibility. |
| Actions, p. 10 | Bets add to existing stakes. Helmets lift the red-line restriction only. A finished horse cannot be bought or receive bets. Jersey marks go on the matching card and are unique. No Bet restrictions do not block ownership. The roller rotates one seat after all hands act. |
| Finish, p. 11 | Only the first three finishers enter the winner’s circle. Further crossings stop at 15. All players complete their actions that round. |
| Scoring, p. 12 | Purses are $35, $25 and $15. Unfinished horses past the line return the stake. Other unfinished bets pay nothing. A matching helmet and jersey pays $5. Highest total wins, with best owned finish breaking ties. |

## What happens at third place

Printed pages 6–8 put the race roll before movement and actions. Page 11 ends the game after the current round. There is one race roll in that round.

1. The first three horses to cross keep their positions. Resolve the rest of the secondary bar in order. Other horses can still move, including past the No Bet line, but cannot go beyond space 15.
2. Finish all outstanding decisions. This includes any remaining bonuses, optional abilities and turns in the normal order. A wild changes only that player’s action number. If Narrow Track causes third place during an action, earlier hands have already acted.
3. In Solo, resolve Roland’s final action using the original dice. Some boxes require one extra horse die for the target. No new race movement follows that die. The action itself can still change a bet, purchase, mark or position.
4. Calculate the scores immediately after the final action. An outstanding Numbers Game instruction expires. Undo from scoring returns to the last decision. Only undoing the crossing itself can reopen third place.

### Reproduce a final round

With events off, use Practice setup to put horses 2, 3 and 6 on space 15. Roll horse 6 and movement 1. Horse 6 takes first place and the two printed marks on its card give second place to horse 2 and third to horse 3. Complete the remaining actions. The last review leads to the scores. In Solo, Roland resolves his action first.

[Final-round tests](tests/finish.cjs) cover all nine combinations of player count and starting seat, the two types of race movement, blocked dice, wilds, rewards, a Narrow Track crossing, manual target dice, scoring and reloads.

## Rulings and compatibility

The booklet describes recovery under Getting Stuck. The supplied Order of Play aid also allows it instead of taking an action. This release follows the explicit alternative on the aid. A player cannot spend and recover a wild in the same action.

Bonuses requiring a bet, purchase, helmet or jersey need a legal target before selection. If every possible action and recovery is exhausted, a forced pass keeps play moving. When tied players own no finishers the result is shared.

Version 0.3.0 stores pending multi-horse choices before moving the group. In an older save where the first target has already moved, its position is kept and only outstanding movement is applied. The update does not replay completed decisions.

The rulebook scoring illustration is included as a regression case. Horses 7, 5 and 4 finish in that order. Horse 1 is past the red line. The four scoring components are $15 in purses, $80 in bets, $10 for two sets and $4 cash, giving $109.

See [the ability guide](ABILITIES.md) for the individual horse powers, mixed-market examples and interpretations. See [the event guide](EVENTS.md) for the eight Track Events and how they interact with horse powers.
