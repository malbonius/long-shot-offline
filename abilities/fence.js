"use strict";
LongShot.abilities.F1 = function ({ money }) {
  money(2);
};
LongShot.abilities.F2 = function ({ gain, can, each, add }) {
  for (let z of [1, 0])
    if (N.some((j) => can(j) && j % 2 === z))
      add(z ? "Odd · $1 each" : "Even · $1 each", () =>
        each(
          (j) => can(j) && j % 2 == z,
          (j) => gain(j, 1),
        ),
      );
};
// Mint Condition shows a normal stake. The helmet has already been marked.
// Like Purple Rein this is an extra bet, not a second Bet action.
LongShot.abilities.F4 = function ({ p, can, gain, add, k }) {
  if (!can(k)) return;
  for (let stake = 1; stake <= Math.min(p.cash, 2); stake++)
    add(
      "Bet $" + stake + " on #" + k,
      () => {
        p.cash -= stake;
        gain(k, stake);
      },
      { kind: "bet", horse: k, stake, cost: stake },
    );
};
LongShot.abilities.F7 = function ({ push, k }) {
  push(k, 3);
};
LongShot.scoring.F = function ({ s, y, award, live }) {
  award("F5", sum(N.map((j) => (live(j) && s.pos[j] >= 12 ? y.b[j] : 0))));
};

LongShot.alternatives.F3 = function ({ each, can, free }) {
  each(can, (j) => free(j, 1));
};
LongShot.alternatives.F6 = function ({ each, n, p, shirts }) {
  each((j) => j != n && p.b[j], shirts);
};
