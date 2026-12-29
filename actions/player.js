"use strict";
LongShot.actions = function ({
  s,
  i,
  p,
  q,
  ev,
  live,
  offer,
  last,
  price,
  toll,
  canBuy,
  owner,
  log,
  id,
  lead,
  barnPurchase,
}) {
  function gain(k, v) {
    p.b[k] += v;
  }
  function purchaseCost(j, kind) {
    return (
      (kind === "free" ? 0 : kind === "half" ? price(j) / 2 : price(j)) + toll()
    );
  }
  function available(j, kind) {
    return canBuy(j) && purchaseCost(j, kind) <= p.cash;
  }
  // Quote the fee before transferring ownership. Never apply the discount to
  // the fee or let a subsequent refund fund the purchase.
  function purchaseChoice(add, j, kind = "normal") {
    if (!available(j, kind)) return;
    const cost = purchaseCost(j, kind),
      fee = toll();
    let label =
      kind === "free"
        ? "Take #" + j
        : (kind === "half" ? "Half price · " : "") +
          "Buy #" +
          j +
          " · $" +
          (cost - fee);
    if (fee) label += " + $2 to " + owner(5).name;
    add(
      label,
      () => {
        if (fee) {
          p.cash -= fee;
          owner(5).cash += fee;
          log("Tollbooth Tina · " + p.name + " paid " + owner(5).name + " $2");
        }
        p.cash -= cost - fee;
        s.own[j] = i;
        const card = id(j);
        if (["A6", "F2", "B6"].includes(card)) q(card);
        barnPurchase(card);
        if (kind === "free" && card === "D6") q("D6");
      },
      { kind: "buy", horse: j, cost, fee },
    );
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
      // Both groups refer to the instant the wager was placed. Earlier
      // optional movements must not recruit new horses into either group.
      if (last(k)) offer("L5", ...N.filter(lead));
      const others = N.filter((x) => x !== k && s.pos[x] === s.pos[k]);
      if (others.length) offer("L3", k, ...others);
    }
    offer("L6");
  }

  return {
    gain,
    purchaseChoice,
    purchaseCost,
    available,
    pair,
    helmet,
    jersey,
    mark,
    bet,
  };
};
