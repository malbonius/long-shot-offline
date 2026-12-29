"use strict";
LongShot.movement = function ({ s, live, ev, log, onMovement }) {
  function move(k, v, race = false, secondary = false) {
    if (!live(k)) {
      onMovement?.({ horse: k, from: s.pos[k], to: s.pos[k], secondary });
      log("#" + k + " already finished · no movement");
      return;
    }
    const old = s.pos[k];
    const limit = race && s.finish.length < 3 ? 16 : 15;
    const target = Math.max(0, Math.min(limit, old + v));
    const mud = ev(6) && old !== s.mud && (old - s.mud) * (target - s.mud) <= 0;
    const landing = mud ? s.mud : target;
    // A compulsory mud stop takes precedence over a crowded landing. One
    // Narrow Track step is allowed per move, even after a backwards move.
    const extra =
      ev(5) &&
      !mud &&
      old !== landing &&
      landing < 16 &&
      (landing < 15 || s.finish.length < 3) &&
      N.filter((j) => j !== k && s.pos[j] === landing).length >= 2;
    s.pos[k] = extra ? landing + 1 : landing;
    const reason = mud
      ? " · Muddy Track"
      : extra
        ? " · Narrow Track +1 from " + landing
        : "";
    log("#" + k + " · " + old + " → " + s.pos[k] + reason);
    if (race && reason && s.summary) s.summary += reason + " (#" + k + ")";
    onMovement?.({
      horse: k,
      from: old,
      to: landing,
      secondary,
      ...(mud ? { event: "Muddy Track" } : {}),
    });
    if (extra)
      onMovement?.({
        horse: k,
        from: landing,
        to: landing + 1,
        secondary,
        event: "Narrow Track",
      });
    if (!live(k)) {
      s.finish.push(k);
      log("#" + k + " finished " + ["", "1st", "2nd", "3rd"][s.finish.length]);
      if (s.finish.length === 3) {
        // Narrow Track can fill the podium during an action after Numbers Game.
        delete s.nextHorse;
        log(
          "Final round · resolve remaining actions, then score. No more race rolls.",
        );
      }
    }
  }

  // Choose all targets first. Taps cannot change the resolution order (p. 8).
  function moveGroup(moves, race = false) {
    const ordered = [...moves].sort(([a], [b]) => a - b);
    for (const [horse, delta] of ordered) move(horse, delta, race, race);
  }
  return { move, moveGroup };
};
