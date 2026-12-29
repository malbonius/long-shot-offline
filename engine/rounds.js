"use strict";
LongShot.rounds = function ({ s, log, move, moveGroup, applyRaceEvents }) {
  function turn() {
    s.phase = "act";
    s.wild = false;
    s.num = s.die;
    s.q = [];
    s.done = false;
    // The next player may differ from the one who completed the preceding choice.
    const { n, offer } = LongShot.context(s);
    if (n == 2) offer("A2");
    if (n == 7) offer("B7");
    if (n == 8) offer("B8");
  }
  function roll(k, v) {
    let a = (s.seed + s.round * 0x6d2b79f5) | 0;
    function rand() {
      a = Math.imul(a ^ (a >>> 15), a | 1);
      a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
      return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
    }
    s.die = k || 1 + Math.floor(rand() * 8);
    s.v = v || movementDie[Math.floor(rand() * 6)];
    const secondary = [...s.marks[s.die]].sort((a, b) => a - b);
    s.summary =
      "#" +
      s.die +
      " +" +
      s.v +
      " · Secondary " +
      (secondary.map((x) => "#" + x).join(", ") || "none");
    const boost = applyRaceEvents();
    if (boost) s.summary += " · Comeback +1";
    if (s.finish.includes(s.die))
      s.summary =
        "Rolled #" +
        s.die +
        " (finished) · Secondary " +
        (secondary.map((j) => "#" + j).join(", ") || "none");
    log(s.summary);
    move(s.die, s.v + Number(boost), true);
    moveGroup(
      secondary.map((x) => [x, 1]),
      true,
    );
    turn();
  }
  function end() {
    if (++s.t < s.players.length) turn();
    else if (s.finish.length === 3) s.phase = "score";
    else {
      s.round++;
      s.t = 0;
      s.phase = "roll";
    }
  }

  return { roll, end };
};
