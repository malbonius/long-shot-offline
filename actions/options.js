"use strict";
// Rebuild the legal choices from the current state on every dispatch.
// Only a choice index travels through the UI. Callbacks never enter a save file.
LongShot.options = function (ctx) {
  const {
    s,
    p,
    n,
    log,
    end,
    q,
    price,
    owner,
    live,
    can,
    last,
    has,
    ev,
    offer,
    move,
    buy,
    bet,
    gain,
    helmet,
    jersey,
    mark,
    cell,
    bonus,
    special,
  } = ctx;
  let out = [],
    [a, k, x] = s.q[0] || [],
    title = a || "Choose an action",
    required = [
      "circle",
      "mixed",
      "three",
      "small",
      "mark",
      "bonus",
      "move",
      "free",
      "helmet",
      "jersey",
      "buy",
      "split",
      "erase",
    ].includes(a);
  function add(t, f, target = { kind: a || "other" }) {
    out.push([
      t,
      () => {
        if (a) s.q.shift();
        else s.done = true;
        log(p.name + " · " + (a ? a + " · " : "") + t);
        // Resolve child effects before returning to pending siblings.
        let rest = s.q.splice(0);
        f();
        s.q.push(...rest);
      },
      target,
    ]);
  }
  function each(test, fn) {
    N.filter(test).forEach(fn);
  }
  function cells(test) {
    idx([...grid])
      .filter((z) => !p.c.includes(z) && test(+grid[z]))
      .forEach((z) =>
        add(
          "Concession " + "ABCD"[z >> 2] + ((z % 4) + 1) + " · #" + grid[z],
          () => cell(z),
          { kind: "concession", cell: z, horse: +grid[z] },
        ),
      );
  }
  function money(v) {
    add("Gain $" + v, () => (p.cash += v));
  }
  function push(j, v) {
    if (live(j)) add("#" + j + " " + (v > 0 ? "+" : "") + v, () => move(j, v));
  }
  function free(j, v) {
    if (can(j))
      add("Free $" + v + " on #" + j, () => gain(j, v), {
        kind: "freeBet",
        horse: j,
        stake: v,
      });
  }
  function hats(j) {
    if (!p.h.includes(j))
      add("Helmet #" + j, () => helmet(j), { kind: "helmet", horse: j });
  }
  function shirts(j) {
    if (!p.j.includes(j) && s.marks[j].length < 8)
      add("Jersey #" + j, () => jersey(j), { kind: "jersey", horse: j });
  }
  function bets(j) {
    if (!can(j)) return;
    for (let v = 1; v <= (has("L4") ? 4 : 3); v++) {
      let cost =
        has("A4") && !p.b[j] ? 0 : v == 4 && has("L2") && last(j) ? 1 : v;
      if (cost <= p.cash)
        add(
          "Bet $" + v + " on #" + j + (cost != v ? " · cost $" + cost : ""),
          () => bet(j, v, cost),
          { kind: "bet", horse: j, stake: v, cost },
        );
    }
    for (const key of ["L1", "B3"])
      if (has(key)) LongShot.betOptions[key]({ ...handlers, j });
  }

  const handlers = {
    ...ctx,
    add,
    each,
    cells,
    money,
    push,
    free,
    hats,
    shirts,
    bets,
    a,
    k,
    x,
  };
  switch (a) {
    case undefined:
      if (s.done) return ["Turn complete", [["Next", end]]];
      if (live(n) && !owner(n) && price(n) <= p.cash)
        add("Buy #" + n + " · $" + price(n), () => buy(n, false), {
          kind: "buy",
          horse: n,
          cost: price(n),
        });
      if (ev(4)) add("Bank · $" + s.v, () => (p.cash += s.v));
      bets(n);
      hats(n);
      shirts(n);
      cells((j) => j == n);
      // Keep the original display order when mixing horse sets.
      for (const key of ["A3", "B1", "B2", "F3", "F6", "H4"])
        if (has(key)) LongShot.alternatives[key](handlers);
      if (!s.wild && p.w < 3 && !out.length)
        add("Recover one wild", () => p.w++);
      if (!out.length && (!p.w || s.wild)) add("Pass", () => {});
      else if (!out.length) {
        title = "Use a wild to act";
        each(
          (j) => j != n,
          (j) =>
            add("Wild #" + j, () => {
              p.w--;
              s.num = j;
              s.wild = true;
              s.done = false;
            }),
        );
      }
      break;
    case "split":
      each(
        (j) => can(j) && j != k && j != x,
        (j) =>
          add("$1 on #" + j, () => {
            gain(j, 1);
            if (!x) q("split", k, j);
          }),
      );
      break;
    case "erase":
      s.marks[k].forEach((j) =>
        add("Erase #" + j, () => s.marks[k].splice(s.marks[k].indexOf(j), 1)),
      );
      break;
    case "mark":
    case "B4":
      title = "Secondary movement on #" + k;
      each(
        (j) => !s.marks[k].includes(j),
        (j) =>
          add(
            "Mark #" + j,
            () => {
              mark(k, j);
              if (a == "mark") {
                offer("B4", k);
                if (owner(k) && owner(k) != p) offer("H7", k);
              }
            },
            { kind: "mark", card: k, horse: j },
          ),
      );
      break;

    case "circle":
    case "mixed":
    case "small":
    case "three":
      title = LongShot.eventChoice(handlers);
      break;
    case "bonus":
      if (ev(3))
        shared.forEach((t, z) => {
          if (!s.used.includes(z) && p.cash >= (z == 3 ? 3 : z == 7 ? 2 : 0))
            add("Shared · " + t, () => special(z), {
              kind: "sharedBonus",
              slot: z,
            });
        });
      title = "Choose a concession bonus";
      bon.forEach((t, z) => {
        if (!p.r.includes(z) && !(ev(1) && [3, 6].includes(z)))
          add(t + " · " + (z + 1), () => bonus(z), { kind: "bonus", slot: z });
      });
      break;
    case "move":
      each(
        (j) => live(j) && j != x,
        (j) => {
          for (let v of [
            k,
            ...(has("F8") || (k < 0 && has("D3")) ? [k + Math.sign(k)] : []),
          ])
            add("#" + j + " " + (v > 0 ? "+" : "") + v, () => {
              move(j, v);
              if (!x && Math.abs(k) == 2) s.q.unshift(["move", k, j]);
            });
        },
      );
      break;
    case "free":
      each(can, (j) => {
        free(j, 3);
        if (has("D4")) free(j, 5);
      });
      break;
    case "buy":
      each(
        (j) => live(j) && !owner(j),
        (j) =>
          add("Take #" + j, () => buy(j, true), {
            kind: "buy",
            horse: j,
            cost: 0,
          }),
      );
      break;
    case "helmet":
      N.forEach(hats);
      break;
    case "jersey":
      N.forEach(shirts);
      break;

    default:
      if (!LongShot.abilities[a]) throw Error("Unknown pending effect");
      LongShot.abilities[a](handlers);
  }
  if (a && (!required || !out.length))
    add(out.length ? "Decline" : "Continue", () => {});
  return [title, out];
};
