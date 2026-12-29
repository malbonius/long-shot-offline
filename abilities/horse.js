"use strict";
LongShot.abilities.H1 = function ({ push, k }) {
  push(k, 1);
};
LongShot.abilities.H2 = function ({ p, add }) {
  p.r.forEach((z) =>
    add(
      "Restore " + bon[z] + " · " + (z + 1),
      () => p.r.splice(p.r.indexOf(z), 1),
      {
        kind: "restore",
        slot: z,
      },
    ),
  );
};
LongShot.abilities.H3 = function ({ push, k }) {
  push(k, 2);
};
LongShot.abilities.H6 = function ({ money }) {
  money(2);
};
LongShot.abilities.H7 = function ({ p, owner, add, k }) {
  add("Steal $" + Math.min(2, owner(k).cash) + " from " + owner(k).name, () => {
    let v = Math.min(2, owner(k).cash);
    owner(k).cash -= v;
    p.cash += v;
  });
};
LongShot.abilities.H8 = function ({ free, k }) {
  free(k, 2);
};
LongShot.scoring.H = function ({ award, sets }) {
  award("H5", sets ? 0 : 10);
};

LongShot.alternatives.H4 = function ({ n, q, add, s }) {
  if (!s.marks[n].length) return;
  add("Into Thin Air · erase on #" + n, () => q("erase", n));
};
