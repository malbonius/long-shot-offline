"use strict";
LongShot.abilities.L3 = function ({ s, move, add, k }) {
  add("Advance all sharing #" + k, () =>
    N.filter((j) => s.pos[j] == s.pos[k]).forEach((j) => move(j, 1)),
  );
};
LongShot.abilities.L5 = function ({ move, lead, add }) {
  add("Leaders −1", () => N.filter(lead).forEach((j) => move(j, -1)));
};
LongShot.abilities.L6 = function ({ s, p, gain, can, add }) {
  if (can(8))
    for (let v = 1; v <= Math.min(p.cash, 3); v++)
      add(
        "Bet $" + v + " on #8",
        () => {
          p.cash -= v;
          gain(8, v);
          s.players
            .filter((y) => y != p)
            .forEach((y) => (y.b[8] = Math.max(0, y.b[8] - 1)));
        },
        { kind: "bet", horse: 8 },
      );
};
LongShot.abilities.L7 = function ({ free, k }) {
  [1, 2, 3].forEach((v) => free(k, v));
};
LongShot.abilities.L8 = function ({ p, gain, can, add, k }) {
  if (can(k))
    for (let v = 1; v <= Math.min(p.cash, 3); v++)
      add(
        "Bet $" + v + " on #" + k,
        () => {
          p.cash -= v;
          gain(k, v);
        },
        { kind: "bet", horse: k },
      );
};
LongShot.scoring.L = function ({ y, award, live }) {
  award("L4", -4 * N.filter((j) => live(j) && y.b[j]).length);
};

LongShot.betOptions.L1 = function ({ p, add, bet, move, j }) {
  if (p.cash)
    add(
      "Strung Along · $1 on #" + j + " & +1",
      () => {
        bet(j, 1, 1);
        move(j, 1);
      },
      { kind: "bet", horse: j },
    );
};
