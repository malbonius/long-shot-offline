"use strict";
LongShot.actions = function ({ s, i, p, q, id, price, ev, live, offer, last }) {
  function gain(k, v) {
    p.b[k] += v;
  }
  function buy(k, free) {
    s.own[k] = i;
    if (!free) p.cash -= price(k);
    if (id(k) == "A6" || id(k) == "F2" || id(k) == "B6") q(id(k));
    if (free) offer("D6");
  }
  function pair(k) {
    if (p.j.includes(k) && p.h.includes(k)) {
      if (ev(0)) q("circle", k);
      for (let a of ["H2", "H3", "H8", "L8"]) offer(a, k);
    }
  }
  function helmet(k) {
    p.h.push(k);
    if (live(k)) offer(s.pos[k] < 12 ? "H1" : "H6", k);
    offer("A8", k);
    offer("F4", k);
    pair(k);
  }
  function jersey(k) {
    p.j.push(k);
    q("mark", k);
    pair(k);
  }
  function mark(k, x) {
    s.marks[k].push(x);
    s.marks[k].sort((a, b) => a - b);
  }
  function bet(k, v, cost) {
    p.cash -= cost;
    gain(k, v);
    if (p.h.includes(k)) offer("B5");
    if (last(k)) offer("F7", k);
    if (v == 3) {
      if (last(k)) offer("L5");
      if (N.some((x) => x != k && s.pos[x] == s.pos[k])) offer("L3", k);
    }
    offer("L6");
  }

  return { gain, buy, pair, helmet, jersey, mark, bet };
};
