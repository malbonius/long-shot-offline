"use strict";
LongShot.scoring.T = function ({
  s,
  y,
  award,
  adjust,
  own,
  owns,
  live,
  id,
  owner,
}) {
  award("T1", own.length >= 3 ? 10 : 0);
  award("T2", live(2) ? -10 : 0);
  award("T3", owns(s.finish[2]) ? 10 : 0);
  if (id(4) == "T4" && owner(4) && own.length)
    adjust("T4", 4 * own.filter((j) => s.marks[4].includes(j)).length);
  award("T5", s.marks[5].length);
  award("T6", 2 * N.filter((j) => y.j.includes(j) !== y.h.includes(j)).length);
  award(
    "T7",
    3 *
      [0, 1, 2, 3].filter((r) =>
        [0, 1, 2, 3].every((z) => y.c.includes(4 * r + z)),
      ).length,
  );
};
