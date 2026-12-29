"use strict";
// Older pending saves only recorded the bet horse, or no leaders.
LongShot.abilities.L3 = function ({ s, moveGroup, add, k }) {
  const group =
    s.q[0].length > 2
      ? s.q[0].slice(1)
      : N.filter((j) => s.pos[j] === s.pos[k]);
  add("Advance " + group.map((j) => "#" + j).join(", ") + " +1", () =>
    moveGroup(group.map((j) => [j, 1])),
  );
};
LongShot.abilities.L5 = function ({ s, moveGroup, lead, add }) {
  const group = s.q[0].length > 1 ? s.q[0].slice(1) : N.filter(lead);
  add("Leaders " + group.map((j) => "#" + j).join(", ") + " −1", () =>
    moveGroup(group.map((j) => [j, -1])),
  );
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

LongShot.betOptions.L1 = function ({ p, add, bet, move, j, has }) {
  for (const cost of has("A4") && !p.b[j] ? [0, 1] : [1])
    if (p.cash >= cost)
      add(
        "Strung Along · $1 on #" +
          j +
          " & +1" +
          (cost ? "" : " · Early Bird Special"),
        () => {
          bet(j, 1, cost);
          move(j, 1);
        },
        { kind: "bet", horse: j, cost, stake: 1 },
      );
};
