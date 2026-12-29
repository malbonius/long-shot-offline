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
LongShot.abilities.F4 = function ({ free, k }) {
  free(k, 1);
  free(k, 2);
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
