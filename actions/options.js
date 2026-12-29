"use strict";
// Rebuild the legal choices from the current state on every dispatch.
// Only a choice index travels through the UI. Callbacks never enter a save file.
// Test the real options against a different action number. Do not start a
// new turn, spend a wild, or let pass/recovery count as a legal target.
LongShot.wildTargets = function (ctx) {
  const { s, p, n } = ctx;
  if (s.phase !== "act" || s.q.length || s.done || s.wild || !p.w) return [];
  return N.filter(
    (j) => j !== n && LongShot.options({ ...ctx, n: j }, true)[1].length > 0,
  );
};
LongShot.options = function (ctx, probe = false) {
  const {
    s,
    p,
    n,
    log,
    end,
    q,
    owner,
    live,
    can,
    available,
    canJersey,
    canHelmet,
    moveGroup,
    last,
    has,
    ev,
    offer,
    move,
    purchaseChoice,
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
    [a, k, x, sFirstDelta] = s.q[0] || [],
    title =
      {
        A1: "Chain Reaction · mark any concession",
        A6: "Miracle Worker · choose a concession, helmet or jersey",
        F2: "Make It Rain · free bets on eligible horses",
        B7: "Fair Play · move a horse outside the lead",
        H2: "Favorite Snack · restore a bonus",
        D8: "You Bettor, You Bet · cash in one stake",
        R1: "Numbers Game · next round",
        R2: "Half Off Sale · choose an extra horse",
        R3: "Loosey Goosey · recover up to two wilds",
        R4: "Clip ’N Save · $2 per horse owned",
        R7: k
          ? "Inventory Check · choose a second jersey"
          : "Inventory Check · mark two jerseys",
        R8: "Capital Gains · $1 per horse owned",
        free: "Place a free bet",
        buy: "Choose a free horse",
        helmet: "Choose a helmet",
        jersey: "Choose a jersey",
        erase: "Into Thin Air · erase a mark on #" + k,
        split:
          "Triple Scoop · choose " + (x ? "the last horse" : "another horse"),
      }[a] ||
      LongShot.cardName(a) ||
      a ||
      "Choose an action",
    required =
      [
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
      ].includes(a) ||
      (a === "R7" && !!k);
  let source = "";
  function add(t, f, target = { kind: a || "other" }) {
    const name = LongShot.cardName(source || a);
    if (source && !t.startsWith(name)) t = name + " · " + t;
    if (target.power) t = LongShot.cardName(target.power) + " · " + t;
    out.push([
      t,
      () => {
        if (a) s.q.shift();
        else s.done = true;
        log(p.name + " · " + (a ? (name || a) + " · " : "") + t);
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
    if (live(j))
      add("#" + j + " " + (v > 0 ? "+" : "") + v, () => move(j, v), {
        kind: "move",
        horse: j,
      });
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
    if (canHelmet(j))
      add("Helmet #" + j, () => helmet(j), { kind: "helmet", horse: j });
  }
  function shirts(j) {
    if (canJersey(j))
      add("Jersey #" + j, () => jersey(j), { kind: "jersey", horse: j });
  }
  function bets(j) {
    if (!can(j)) return;
    const discounted = has("L2") && last(j);
    const expanded = has("L4") && j === n;
    for (let v = 1; v <= (expanded || discounted ? 4 : 3); v++) {
      function quote(cost, power) {
        if (cost <= p.cash)
          add(
            "Bet $" + v + " on #" + j + (cost != v ? " · cost $" + cost : ""),
            () => bet(j, v, cost),
            { kind: "bet", horse: j, stake: v, cost, power },
          );
      }
      // A voluntary discount does not remove a legal full-price action.
      if (has("A4") && !p.b[j]) quote(0, "A4");
      if (v === 4 && discounted) quote(1, "L2");
      if (v < 4 || expanded) quote(v, v === 4 ? "L4" : undefined);
    }
    if (j !== n) return; // A replacement bet cannot select a second replacement.
    for (const key of ["L1", "B3"])
      if (has(key)) LongShot.betOptions[key]({ ...handlers, j });
  }

  // Choose the distance for each horse separately, including shared bonuses.
  function distances(delta) {
    const extra = Number(has("F8")) + Number(delta < 0 && has("D3"));
    return Array.from(
      { length: extra + 1 },
      (_, i) => delta + i * Math.sign(delta),
    );
  }

  const handlers = {
    distances,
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
      purchaseChoice(add, n);
      if (ev(4)) add("Bank · $" + s.v, () => (p.cash += s.v));
      bets(n);
      hats(n);
      shirts(n);
      cells((j) => j == n);
      // Keep the original display order when mixing horse sets.
      for (const key of ["A3", "B1", "B2", "F3", "F6", "H4", "R6"])
        if (has(key)) {
          source = key;
          LongShot.alternatives[key](handlers);
          source = "";
        }
      if (probe) break;
      // The supplied player aid explicitly permits recovery instead of acting.
      if (!s.wild && p.w < 3) {
        if (!out.length) title = "No action on #" + n;
        add("Recover one wild", () => p.w++, { kind: "recover" });
      } else if (!out.length) {
        const targets = LongShot.wildTargets(ctx);
        if (targets.length) {
          title = "Use a wild to act";
          targets.forEach((j) =>
            add(
              "Wild #" + j,
              () => {
                p.w--;
                s.num = j;
                s.wild = true;
                s.done = false;
              },
              { kind: "wild", horse: j },
            ),
          );
        } else {
          title = "No legal action available";
          add("Pass", () => {}, { kind: "pass" });
        }
      }
      break;
    case "split":
      each(
        (j) => can(j) && j != k && j != x,
        (j) =>
          add(
            "$1 on #" + j,
            () => {
              gain(j, 1);
              if (!x) q("split", k, j);
            },
            { kind: "freeBet", horse: j, stake: 1 },
          ),
      );
      break;
    case "erase":
      s.marks[k].forEach((j) =>
        add("Erase #" + j, () => s.marks[k].splice(s.marks[k].indexOf(j), 1), {
          kind: "erase",
          card: k,
          horse: j,
        }),
      );
      break;
    case "mark":
    case "B4":
      title =
        (a === "B4"
          ? "Double Crosser · extra mark on #"
          : "Secondary movement on #") + k;
      each(
        (j) => !s.marks[k].includes(j),
        (j) =>
          add(
            "Mark #" + j,
            () => {
              mark(k, j);
              if (a == "mark") {
                if (s.marks[k].length < 8) offer("B4", k);
                if (owner(k)?.cash && owner(k) != p) offer("H7", k);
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
          if (
            !s.used.includes(z) &&
            (z === 3
              ? p.cash >= 3 && N.some(canHelmet) && N.some(canJersey)
              : z === 7
                ? p.cash >= 2 && N.filter(canJersey).length >= 2
                : z === 2 || z === 6
                  ? N.filter(can).length >= 2
                  : true)
          )
            add("Shared · " + t, () => special(z), {
              kind: "sharedBonus",
              slot: z,
            });
        });
      title = "Choose a concession bonus";
      bon.forEach((t, z) => {
        if (
          !p.r.includes(z) &&
          !(ev(1) && [3, 6].includes(z)) &&
          (![4, 7].includes(z) || N.some(can)) &&
          (z !== 9 || N.some(canHelmet)) &&
          (z !== 10 || N.some(canJersey)) &&
          (z !== 11 || N.some((j) => available(j, "free")))
        )
          add(t + " · " + (z + 1), () => bonus(z), { kind: "bonus", slot: z });
      });
      break;
    case "move":
      title =
        Math.abs(k) === 2
          ? x
            ? "Choose a second horse · first #" + x
            : "Choose two different horses"
          : "Choose a horse";
      each(
        (j) => live(j) && j != x,
        (j) => {
          for (const v of distances(k))
            add(
              "#" + j + " " + (v > 0 ? "+" : "") + v,
              () => {
                if (!x && Math.abs(k) === 2) q("move", k, j, v);
                else if (x && sFirstDelta !== undefined)
                  moveGroup([
                    [x, sFirstDelta],
                    [j, v],
                  ]);
                else move(j, v); // Single horse, or first target already moved in an older save.
              },
              { kind: "move", horse: j },
            );
        },
      );
      break;
    case "free":
      each(can, (j) => {
        free(j, 3);
        if (has("D4")) {
          source = "D4";
          free(j, 5);
          source = "";
        }
      });
      break;
    case "buy":
      N.forEach((j) => purchaseChoice(add, j, "free"));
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
  if (a && !out.length) title += " · no eligible target";
  if (a && (!required || !out.length))
    add(out.length ? "Decline" : "Continue", () => {});
  return [title, out];
};
