"use strict";
// One context per decision. Nothing here is shared between concurrent races.
LongShot.context = function (s, onMovement) {
  const i = s.solo ? s.t % 2 : (s.round - 1 + s.t) % s.players.length,
    p = s.players[i],
    n = s.num;
  function ev(z) {
    return s.events.includes(z);
  }
  function id(k) {
    return s.m[k] + k;
  }
  function price(k) {
    return id(k) == "T2" ? 4 : 12 - 2 * Math.ceil(k / 2);
  }
  function has(a) {
    return !(s.solo && i === 1) && id(+a[1]) == a && s.own[a[1]] == i;
  }
  function owner(k) {
    return s.players[s.own[k]];
  }
  function live(k) {
    return k > 0 && k <= 8 && s.pos[k] < 16;
  }
  function can(k) {
    return live(k) && (s.pos[k] < 12 || p.h.includes(k));
  }
  function canBuy(k) {
    return live(k) && !owner(k);
  }
  function canHelmet(k) {
    return !p.h.includes(k);
  }
  function canJersey(k) {
    return !p.j.includes(k) && s.marks[k].length < 8;
  }
  function last(k) {
    return live(k) && s.pos[k] == Math.min(...s.pos.slice(1));
  }
  function lead(k) {
    return (
      live(k) && s.pos[k] == Math.max(...N.filter(live).map((x) => s.pos[x]))
    );
  }
  function log(t) {
    s.log.unshift("R" + s.round + " · " + t);
  }
  function q(...a) {
    s.q.push(a);
  }
  function offer(a, ...b) {
    if (has(a)) q(a, ...b);
  }

  const ctx = {
    onMovement,
    s,
    i,
    p,
    n,
    ev,
    id,
    price,
    has,
    owner,
    live,
    can,
    canBuy,
    canHelmet,
    canJersey,
    last,
    lead,
    log,
    q,
    offer,
  };
  for (const install of [
    LongShot.movement,
    LongShot.trackEvents,
    LongShot.barn,
    LongShot.actions,
    LongShot.concessions,
    LongShot.rounds,
    LongShot.scores,
  ])
    Object.assign(ctx, install(ctx));
  return ctx;
};
