"use strict";
LongShot.trackEvents = function ({ s, p, q, ev, last, log }) {
  function special(z) {
    s.used.push(z);
    switch (z) {
      case 0:
        p.cash += 9;
        break;
      case 1:
      case 5:
        q("mixed");
        break;
      case 2:
      case 6:
        q("small", 2);
        break;
      case 3:
        p.cash -= 3;
        q("helmet");
        q("jersey");
        break;
      case 4:
        q("three", 0, 0);
        break;
      case 7:
        p.cash -= 2;
        q("jersey");
        q("jersey");
        break;
    }
  }
  function applyRaceEvents() {
    if (ev(2))
      s.players.forEach((y, j) => {
        if (s.luck[j] === s.die) {
          y.cash++;
          log(y.name + " · Lucky Number +$1");
        }
      });
    return ev(7) && last(s.die);
  }
  return { special, applyRaceEvents };
};
