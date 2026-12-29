"use strict";
// R is the Barn set. B is already used by Boot.
LongShot.barn = function (ctx) {
  const { s, i, p, owner, id, q } = ctx;
  const count = () => N.filter((j) => s.own[j] === i).length;
  function toll() {
    return !(s.solo && s.own[5] === 1) &&
      id(5) === "R5" &&
      owner(5) &&
      owner(5) !== p &&
      count() === 1
      ? 2
      : 0;
  }
  function barnPurchase(card) {
    if (card === "R1" && s.finish.length < 3) q(card);
    if (card === "R2" && N.some((n) => ctx.available(n, "half"))) q(card);
    if (card === "R3" && p.w < 3) q(card);
    if (card === "R4") q(card);
    if (card === "R7" && p.j.length < 8) q(card);
  }
  return { count, toll, barnPurchase };
};
LongShot.abilities.R1 = ({ s, add }) => {
  add("Set next round’s horse die to #1", () => {
    s.nextHorse = 1;
  });
};
LongShot.abilities.R2 = ({ purchaseChoice, add }) => {
  for (const j of N) purchaseChoice(add, j, "half");
};
LongShot.abilities.R3 = ({ p, add }) => {
  for (let v = 1; v <= Math.min(3 - p.w, 2); v++)
    add(
      "Recover " + v + " wild" + (v === 1 ? "" : "s"),
      () => {
        p.w += v;
      },
      { kind: "recover", amount: v },
    );
};
LongShot.abilities.R4 = ({ count, money }) => money(2 * count());
LongShot.alternatives.R6 = ({ s, p, add, price }) => {
  if (!s.finish.length)
    add(
      "Sell #6 to the bank · +$" + price(6),
      () => {
        s.own[6] = -1;
        p.cash += price(6);
      },
      { kind: "sell", horse: 6 },
    );
};
LongShot.abilities.R7 = ({ p, k, add, q, pair }) => {
  for (const j of N)
    if (!p.j.includes(j))
      add(
        "Mark jersey #" + j,
        () => {
          p.j.push(j);
          // Mark both before testing set completion. Never run the Jersey
          // action, even when the underlying secondary movement bar is full.
          if (!k && p.j.length < 8) q("R7", j);
          else {
            if (k) pair(k);
            pair(j);
          }
        },
        { kind: "jersey", horse: j },
      );
};
LongShot.abilities.R8 = ({ count, money }) => money(count());
