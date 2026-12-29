"use strict";
LongShot.trackEvents = function ({
  s,
  p,
  q,
  ev,
  last,
  log,
  canHelmet,
  canJersey,
  can,
}) {
  // Both the card and the fallback buttons use the same test. The marks
  // belong to the table. Each of the duplicate printed spaces is independent.
  function blockedBonus(z) {
    if (s.used.includes(z)) return "Taken";
    if (z === 3) {
      if (p.cash < 3) return "Needs $3";
      if (!N.some(canHelmet)) return "No helmet left";
      if (!N.some(canJersey)) return "No jersey available";
    }
    if (z === 7) {
      if (p.cash < 2) return "Needs $2";
      if (N.filter(canJersey).length < 2) return "Needs two jerseys";
    }
    if ((z === 2 || z === 6) && N.filter(can).length < 2)
      return "Needs two eligible horses";
    return "";
  }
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
  function luckyNumber(horse, extra = false) {
    if (!ev(2)) return;
    s.players.forEach((y, j) => {
      if (s.luck[j] === horse) {
        y.cash++;
        log(
          y.name +
            " · Lucky Number #" +
            horse +
            (extra ? " (Roland’s extra die)" : "") +
            " · +$1",
        );
      }
    });
  }
  function applyRaceEvents() {
    // Numbers Game sets the horse die without rolling it. The movement
    // die and secondary marks still resolve normally.
    if (s.fixedHorse) return false;
    luckyNumber(s.die);
    return ev(7) && last(s.die);
  }
  return { special, blockedBonus, luckyNumber, applyRaceEvents };
};
