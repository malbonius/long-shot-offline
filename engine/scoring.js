"use strict";
LongShot.scores = function ({ s, owner, id, ev, live }) {
  function score(y) {
    let owns = (j) => owner(j) == y,
      hasCard = (a) => owns(+a[1]) && id(+a[1]) == a,
      own = N.filter(owns),
      sets = y.j.filter((j) => y.h.includes(j)).length,
      rank = s.finish.findIndex(owns),
      cards = [],
      boosted = s.finish.includes(8) && owner(8) && id(8) === "T8",
      purse = sum(
        s.finish.map((j, z) =>
          owns(j) ? [35, 25, 15][z] + (boosted ? 10 : 0) : 0,
        ),
      ),
      tickets = N.map((horse) => {
        const stake = y.b[horse],
          place = s.finish.indexOf(horse) + 1;
        const multiplier = place
          ? odds[horse] - place + 1
          : Number(s.pos[horse] >= 12);
        return {
          horse,
          stake,
          place,
          multiplier,
          returnValue: stake * multiplier,
        };
      }).filter((t) => t.stake > 0),
      bets = sum(tickets.map((t) => t.returnValue)),
      extra = 0;
    function record(code, value, column = "Cards") {
      cards.push({ code, name: LongShot.cardName(code), value, column });
      if (column === "Cards") extra += value;
    }
    function award(a, v) {
      if (hasCard(a)) record(a, v);
    }
    if (boosted && rank !== -1)
      record("T8", 10 * s.finish.filter(owns).length, "Purse");

    for (const modifier of Object.values(LongShot.scoring))
      modifier({
        s,
        y,
        award,
        adjust: record,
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
    return {
      y,
      tickets,
      cards,
      parts,
      total: sum(parts),
      rank: rank < 0 ? 4 : rank,
    };
  }

  return { score };
};
