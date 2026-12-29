"use strict";
// Printed solo sheet, rows 1–8 and the default row. Columns are indexed
// by the movement die, so their order here is reversed on the artwork.
LongShot.solo = (() => {
  const chart = [
    [
      "Buy the leading unowned horse",
      "Bet $2 on the leader",
      "Mark the leading horse I own on the extra card",
    ],
    [
      "Buy the lowest-numbered unowned horse",
      "Bet $3 on the leading horse I own",
      "Mark the last horse I own on the extra card and gain $1",
    ],
    [
      "Buy the leading unowned horse",
      "Bet $1 on each horse I own",
      "Mark all horses I own on the extra card",
    ],
    ["Gain $4", "Place a free $2 bet on the extra horse", "Gain $2"],
    [
      "Buy the extra horse",
      "Bet $2 on each of the two leaders",
      "Mark my highest bet on the extra card",
    ],
    [
      "Mark the leading horse I own on the extra card",
      "Place a free $1 bet on each horse I own",
      "Gain $1 per mark on the leader’s card",
    ],
    [
      "Buy the extra horse",
      "Move your leading horse back two spaces",
      "Mark the leading horse I own on the extra card",
    ],
    [
      "Buy the extra horse",
      "Move your highest bet back two spaces",
      "Mark my leading horse on its own card",
    ],
    [
      "Gain $3",
      "Advance my highest bet two spaces",
      "Place a free $2 bet on the leader, ignoring the No Bet line",
    ],
  ];
  const extraCells = new Set([15, 16, 17, 18, 24, 31, 32, 33, 35, 37]);
  // A separate deterministic die keeps the next race roll unchanged and
  // makes Undo, reload and replay agree.
  function extraDie(seed, round) {
    let a = (seed + Math.imul(round, 0x6d2b79f5)) | 0;
    a = Math.imul(a ^ (a >>> 15), a | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return 1 + ((a ^ (a >>> 14)) & 7);
  }
  function resolve(ctx, override) {
    const { s, live, p, can, canBuy, price, toll, owner, move, mark, log } =
      ctx;
    const cell = s.v * 10 + s.die;
    const extra = extraCells.has(cell)
      ? (override ?? extraDie(s.seed, s.round))
      : null;
    const own = N.filter((j) => s.own[j] === 1);
    const running = N.filter(live);
    const order = (numbers, direction = 1) =>
      numbers
        .filter(live)
        .sort((a, b) => direction * (s.pos[b] - s.pos[a]) || a - b);
    const leaders = order(running),
      first = leaders[0],
      mine = order(own);
    const highest = (who) =>
      N.filter((j) => who.b[j] > 0).sort(
        (a, b) => who.b[b] - who.b[a] || a - b,
      )[0];
    const state = {
      round: s.round,
      horse: s.die,
      distance: s.v,
      extra,
      reason: "",
      result: "",
      cash: p.cash,
    };
    // Lucky Number counts every horse die roll. No race movement, new
    // action, or start-of-turn power follows this target selection.
    if (extra) ctx.luckyNumber(extra, true);
    function blocked(reason) {
      state.reason = reason;
      return false;
    }
    function done(result) {
      state.result = result;
      return true;
    }
    function gain(amount) {
      if (!amount) return blocked("The leader has no marks");
      p.cash += amount;
      return done("Gained $" + amount);
    }
    function buy(j) {
      if (!j) return blocked("No unowned horse is still racing");
      if (!canBuy(j))
        return blocked(
          "#" + j + (live(j) ? " already has an owner" : " has finished"),
        );
      const fee = toll(),
        amount = price(j) + fee;
      if (p.cash < amount)
        return blocked("Not enough cash for #" + j + " ($" + amount + ")");
      p.cash -= amount;
      if (fee) owner(5).cash += fee;
      s.own[j] = 1;
      return done(
        "Bought #" +
          j +
          " for $" +
          price(j) +
          (fee ? " and paid you a $2 toll" : ""),
      );
    }
    function bet(targets, stake, free = false, ignoreLine = false) {
      if (!targets.length || targets.some((j) => !j))
        return blocked("No eligible horse");
      const invalid = targets.find((j) => !live(j) || (!ignoreLine && !can(j)));
      if (invalid)
        return blocked(
          "#" +
            invalid +
            (live(invalid) ? " is past the No Bet line" : " has finished"),
        );
      const cost = free ? 0 : stake * targets.length;
      if (p.cash < cost)
        return blocked("Not enough cash for the $" + cost + " bet");
      p.cash -= cost;
      targets.forEach((j) => (p.b[j] += stake));
      return done(
        (free ? "Free bet of $" : "Bet $") +
          stake +
          (targets.length > 1 ? " each" : "") +
          " on " +
          targets.map((j) => "#" + j).join(", "),
      );
    }
    function place(card, boxes, bonus = 0) {
      if (!card || !boxes.length || !boxes[0])
        return blocked("No matching horse");
      const open = boxes.filter((j) => !s.marks[card].includes(j));
      if (!open.length) return blocked("Already marked on card #" + card);
      open.forEach((j) => mark(card, j));
      p.cash += bonus;
      return done(
        "Marked " +
          open.map((j) => "#" + j).join(", ") +
          " on card #" +
          card +
          (bonus ? " and gained $1" : ""),
      );
    }
    function shift(j, delta) {
      if (!j || !live(j)) return blocked("No matching horse still racing");
      const from = s.pos[j];
      if ((delta < 0 && from === 0) || (delta > 0 && from === 15))
        return blocked("#" + j + " cannot move further");
      move(j, delta);
      return done(
        "Moved #" +
          j +
          " from " +
          from +
          " to " +
          (s.pos[j] === 16 ? "the finish" : s.pos[j]),
      );
    }
    function attempt() {
      switch (cell) {
        case 11:
        case 13:
          return buy(order(N.filter(canBuy))[0]);
        case 12:
          return buy(N.find(canBuy));
        case 14:
          return gain(4);
        case 15:
        case 17:
        case 18:
          return buy(extra);
        case 16:
        case 31:
        case 37:
          return place(extra, [mine[0]]);
        case 21:
          return bet([first], 2);
        case 22:
          return bet([mine[0]], 3);
        case 23:
        case 26:
          return bet(own.filter(can), 1, cell === 26);
        case 24:
          return bet([extra], 2, true);
        case 25:
          return bet(leaders.slice(0, 2), 2);
        case 27:
          return shift(order(N.filter((j) => s.own[j] === 0))[0], -2);
        case 28:
          return shift(highest(s.players[0]), -2);
        case 32:
          return place(extra, [order(own, -1)[0]], 1);
        case 33:
          return place(extra, own);
        case 34:
          return gain(2);
        case 35:
          return place(extra, [highest(p)]);
        case 36:
          return gain(s.marks[first].length);
        case 38:
          return place(mine[0], [mine[0]]);
        default:
          throw Error("Invalid solo dice");
      }
    }
    if (!attempt()) {
      const reason = state.reason;
      const ok =
        s.v === 1
          ? gain(3)
          : s.v === 2
            ? shift(highest(p), 2)
            : bet([first], 2, true, true);
      if (!ok) state.result = "No action · " + state.reason;
      state.reason = reason;
    }
    s.lastRoland = state;
    log(
      "Roland Wright · #" +
        s.die +
        " / " +
        s.v +
        (extra ? " · extra #" + extra : "") +
        " · " +
        chart[s.die - 1][s.v - 1] +
        (state.reason ? " · " + state.reason + " · Default" : "") +
        " · " +
        state.result,
    );
    ctx.end();
  }
  function valid(s) {
    if (
      s.soloExtra !== undefined &&
      (!s.solo ||
        !["act", "roland"].includes(s.phase) ||
        !N.includes(s.soloExtra) ||
        !extraCells.has(s.v * 10 + s.die))
    )
      return false;
    if (s.solo === undefined) return !s.lastRoland && s.phase !== "roland";
    if (s.solo !== true || s.players.length !== 2) return false;
    const y = s.players[1],
      r = s.lastRoland;
    if (
      y.c.length ||
      y.h.length ||
      y.j.length ||
      y.r.length ||
      y.w ||
      y.circled.length ||
      s.players[0].d === y.d
    )
      return false;
    if (s.t !== (s.phase === "score" ? 2 : s.phase === "roland" ? 1 : 0))
      return false;
    if (
      s.phase === "roland" &&
      (s.q.length ||
        s.pending ||
        !s.done ||
        !N.includes(s.die) ||
        ![1, 2, 3].includes(s.v))
    )
      return false;
    if (!r) return s.round === 1 && s.phase !== "score" && r === undefined;
    return (
      r.round === s.round - Number(s.phase !== "score") &&
      r.round >= 1 &&
      N.includes(r.horse) &&
      [1, 2, 3].includes(r.distance) &&
      (extraCells.has(r.distance * 10 + r.horse)
        ? N.includes(r.extra)
        : r.extra === null) &&
      Number.isSafeInteger(r.cash) &&
      r.cash >= 0 &&
      typeof r.reason === "string" &&
      typeof r.result === "string"
    );
  }
  return {
    chart,
    resolve,
    valid,
    extraDie,
    needsRoll: (horse, distance) => extraCells.has(distance * 10 + horse),
  };
})();
