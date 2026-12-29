"use strict";
LongShot.abilities.D1 = function ({ money }) {
  money(1);
};
LongShot.abilities.D2 = function ({ money }) {
  money(2);
};
LongShot.abilities.D5 = function ({ p, add }) {
  if (p.w < 3) add("Recover a wild", () => p.w++, { kind: "recover" });
};
LongShot.abilities.D6 = function ({ money }) {
  money(6);
};
LongShot.abilities.D7 = function ({ money }) {
  money(7);
};
LongShot.abilities.D8 = function ({ p, each, add }) {
  each(
    (j) => p.b[j] > 0,
    (j) =>
      add(
        "Cash in #" + j + " · $" + p.b[j],
        () => {
          p.cash += p.b[j];
          p.b[j] = 0;
        },
        { kind: "cashOut", horse: j },
      ),
  );
};
