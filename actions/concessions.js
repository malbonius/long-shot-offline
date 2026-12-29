"use strict";
LongShot.concessions = function ({ p, q, offer }) {
  function row(x) {
    return [0, 1, 2, 3].every((j) => p.c.includes(4 * x + j));
  }
  function cell(x) {
    p.c.push(x);
    let r = row(x >> 2),
      c = [0, 1, 2, 3].every((j) => p.c.includes((x % 4) + 4 * j));
    for (let l of [r, c])
      if (l) {
        q("bonus");
        offer("D1");
        offer("D8");
        offer("L7", +grid[x]);
      }
    if (r) {
      offer("F1");
      offer("A5");
      offer("D5");
    }
    if (c) offer("A1");
  }
  function bonus(x) {
    p.r.push(x);
    if (x < 3) {
      p.cash += 7;
      offer("D2");
      if ([0, 1, 2].every((j) => p.r.includes(j))) offer("D7");
    } else if (x == 4 || x == 7) q("free");
    else if (x >= 9) q(["helmet", "jersey", "buy"][x - 9]);
    else q("move", { 3: -2, 5: 2, 6: -3, 8: 3 }[x], 0);
  }

  return { cell, bonus };
};
