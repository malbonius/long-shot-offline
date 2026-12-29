"use strict";
LongShot.abilities.B5 = function ({ money }) {
  money(1);
};
LongShot.abilities.B6 = function ({ moveGroup, live, each, add }) {
  each(
    (j) => live(j) && j != 6,
    (j) =>
      add(
        "#6 and #" + j + " +2",
        () => {
          moveGroup([
            [6, 2],
            [j, 2],
          ]);
        },
        { kind: "move", horse: j },
      ),
  );
};
LongShot.abilities.B7 = function ({ lead, live, each, push }) {
  each(
    (j) => live(j) && !lead(j),
    (j) => push(j, 2),
  );
};
LongShot.abilities.B8 = function ({ s, p, add }) {
  add("Others lose $2", () =>
    s.players
      .filter((y) => y != p)
      .forEach((y) => (y.cash = Math.max(0, y.cash - 2))),
  );
};

LongShot.betOptions.B3 = function ({ p, can, add, gain, q, j }) {
  if (p.cash >= 3 && N.filter(can).length >= 3)
    add(
      "Triple Scoop · $1 × 3",
      () => {
        p.cash -= 3;
        gain(j, 1);
        q("split", j, 0);
      },
      { kind: "bet", horse: j, cost: 3 },
    );
};
LongShot.alternatives.B1 = function ({ n, bets }) {
  if (n > 1) bets(n - 1);
};
LongShot.alternatives.B2 = function ({ p, n, add }) {
  p.c
    .filter((z) => grid[z] == n)
    .forEach((z) =>
      add(
        "Erase " + "ABCD"[z >> 2] + ((z % 4) + 1),
        () => p.c.splice(p.c.indexOf(z), 1),
        { kind: "clearCell", cell: z },
      ),
    );
};
