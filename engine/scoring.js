"use strict";
LongShot.scores = function ({ s, owner, id, ev, live }) {
  function score(y) {
    let owns = (j) => owner(j) == y,
      hasCard = (a) => owns(+a[1]) && id(+a[1]) == a,
      own = N.filter(owns),
      sets = y.j.filter((j) => y.h.includes(j)).length,
      rank = s.finish.findIndex(owns),
      purse = sum(
        s.finish.map((j, z) =>
          owns(j)
            ? [35, 25, 15][z] +
              (s.finish.includes(8) && owner(8) && id(8) == "T8" ? 10 : 0)
            : 0,
        ),
      ),
      bets = sum(
        N.map(
          (j) =>
            y.b[j] *
            (live(j) ? +(s.pos[j] >= 12) : odds[j] - s.finish.indexOf(j)),
        ),
      ),
      extra = 0;
    function award(a, v) {
      if (hasCard(a)) extra += v;
    }

    for (const modifier of Object.values(LongShot.scoring))
      modifier({
        s,
        y,
        award,
        adjust: (v) => (extra += v),
        own,
        owns,
        sets,
        live,
        id,
        owner,
      });
    let parts = [
      purse,
      bets,
      ev(0) ? y.circled.length * 7 : sets * 5,
      y.cash,
      extra,
    ];
    return { y, parts, total: sum(parts), rank: rank < 0 ? 4 : rank };
  }

  return { score };
};
