"use strict";
LongShot.movement = function ({ s, live, ev, log }) {
  function move(k, v, race = false) {
    if (!live(k)) {
      log("#" + k + " already finished · no movement");
      return;
    }
    let old = s.pos[k];
    if (ev(6) && (old - s.mud) * (old + v - s.mud) < 0) v = s.mud - old;
    s.pos[k] = Math.max(
      0,
      Math.min(race && s.finish.length < 3 ? 16 : 15, s.pos[k] + v),
    );
    if (
      ev(5) &&
      old != s.pos[k] &&
      live(k) &&
      s.pos.filter((v, j) => j > 0 && v == s.pos[k]).length >= 3
    )
      s.pos[k] = Math.min(s.finish.length < 3 ? 16 : 15, s.pos[k] + 1);
    log("#" + k + " · " + old + " → " + s.pos[k]);
    if (!live(k)) {
      s.finish.push(k);
      log("#" + k + " finished " + ["", "1st", "2nd", "3rd"][s.finish.length]);
    }
  }

  // Choose all targets first. Taps cannot change the resolution order (p. 8).
  function moveGroup(moves, race = false) {
    const ordered = [...moves].sort(([a], [b]) => a - b);
    for (const [horse, delta] of ordered) move(horse, delta, race);
  }
  return { move, moveGroup };
};
