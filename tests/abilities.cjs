// One focused example per printed horse, then interactions between markets.
// Prepare the table immediately before the action unless the die is the trigger.
module.exports = ({ assert, LS, start, choose, roll }) => {
  const { transition, context, view, storage } = LS;
  const checked = new Set();
  const player = (s) => s.players[0];
  const save = (s) => storage.decode(storage.encode(s, [])).s;
  const picks = (s, ...labels) => labels.reduce(choose, s);
  const labels = (s) => view(s).choices.map((c) => c.label);
  const matching = (s, part) => {
    const matches = labels(s).filter((label) => label.includes(part));
    assert.equal(matches.length, 1, part + " in " + labels(s).join(" / "));
    return choose(s, matches[0]);
  };
  const eq = assert.equal;
  function table(codes, n = 1, options = {}) {
    const s = start(options);
    Object.assign(s, {
      phase: "act",
      die: n,
      num: n,
      v: 1,
      done: false,
      wild: false,
    });
    for (const id of codes.split(" ").filter(Boolean)) {
      const j = +id[1];
      s.m[j] = id[0];
      s.own[j] = 0;
    }
    player(s).b.fill(0);
    return s;
  }
  function rolling(codes, n, count = 2) {
    const s = table(codes, n, { count });
    s.phase = "roll";
    return s;
  }
  function line(s) {
    player(s).c = [1, 2, 3];
    s.die = s.num = 8;
    return choose(s, "Concession A1 · #8");
  }
  function buy(s, j = +s.num) {
    s.own[j] = -1;
    return matching(s, "Buy #" + j + " ·");
  }
  function score(s, seat = 0) {
    const row = context(s).score(s.players[seat]);
    eq(
      row.parts[4],
      row.cards
        .filter((c) => c.column === "Cards")
        .reduce((v, c) => v + c.value, 0),
    );
    return row;
  }
  function points(s, id, seat = 0) {
    const card = score(s, seat).cards.find((c) => c.code === id);
    assert(card, id + " missing");
    eq(card.name, LS.cardName(id));
    return card.value;
  }
  function finish(s, ...numbers) {
    s.finish = numbers;
    numbers.forEach((j) => (s.pos[j] = 16));
  }
  function test(id, fn, n = 1) {
    assert(!checked.has(id));
    assert(LS.cardName(id));
    try {
      fn(table(id, n));
      checked.add(id);
    } catch (e) {
      console.error(id, LS.cardName(id));
      throw e;
    }
  }
  test("A1", (s) => {
    player(s).c = [4, 8, 12];
    s = picks(s, "Concession A1 · #8", "$7 · 1", "Concession A2 · #3");
    eq(player(s).c.join(), "4,8,12,0,1");
    eq(player(s).cash, 19);
  }, 8);
  test("A2", () => {
    const r = roll(rolling("A2", 2), 2);
    eq(player(choose(r, "Gain $2")).cash, 14);
    eq(choose(r, "Decline").t, 0);
    const other = roll(rolling("A2", 1), 1);
    eq(transition(other, { type: "wild", horse: 2 }).q.length, 0);
  });
  test("A3", (s) => {
    const options = view(s).choices.filter((c) =>
      c.label.includes("Scatter Shot"),
    );
    assert(options.length && options.every((c) => c.target.horse === 2));
    eq(player(transition(s, options[0].command)).c.length, 5);
  });
  test("A4", (s) => {
    eq(player(choose(s, "Bet $3 on #1")).cash, 9);
    player(s).cash = 0;
    const free = matching(s, "Bet $3 on #1");
    eq(player(free).b[1], 3);
    eq(player(free).cash, 0);
    player(s).b[1] = 1;
    assert(!labels(s).some((t) => t.includes("Bet $")));
  });
  test("A5", (s) => {
    s.pos[1] = 5;
    eq(picks(line(s), "$7 · 1", "#1 -1").pos[1], 4);
  });
  test("A6", (s) => {
    s = buy(s);
    assert(labels(s).some((t) => t.includes("Concession")));
    assert(labels(s).includes("Helmet #2"));
    s = picks(s, "Jersey #2", "Mark #6");
    eq(s.marks[2].join(), "5,6");
    eq(player(s).cash, 6);
  }, 6);
  test("A7", (s) => {
    player(s).b[2] = 6;
    player(s).b[4] = 1;
    eq(points(s, "A7"), 4);
  });
  test("A8", (s) => {
    s.pos[1] = 14;
    eq(picks(s, "Helmet #1", "#1 +1").pos[1], 15);
  });
  test("F1", (s) => eq(player(picks(line(s), "$7 · 1", "Gain $2")).cash, 21));
  test("F2", (s) => {
    s.pos[3] = 12;
    finish(s, 5);
    player(s).h = [5];
    const r = choose(buy(s), "Odd · $1 each");
    eq(player(r).b.join(), "0,1,0,0,0,0,0,1,0");
    eq(player(r).cash, 2);
  }, 2);
  test("F3", (s) => {
    player(s).cash = 0;
    s.pos[3] = 12;
    assert(!labels(s).some((t) => t.includes("Free $1 on #3")));
    eq(player(matching(s, "Free $1 on #7")).b[7], 1);
  });
  test("F4", (s) => {
    s.pos[1] = 13;
    s = picks(s, "Helmet #1", "Free $2 on #1");
    eq(player(s).b[1], 2);
    eq(player(s).cash, 12);
  });
  test("F5", (s) => {
    player(s).b.fill(3);
    s.pos[1] = 12;
    s.pos[2] = 15;
    finish(s, 3);
    eq(points(s, "F5"), 6);
  });
  test("F6", (s) => {
    player(s).b[3] = 2;
    s = matching(s, "Dirty Laundry · Jersey #3");
    s = choose(s, "Mark #2");
    eq(player(s).j.join(), "3");
    eq(s.marks[3].join(), "1,2");
  });
  test("F7", (s) => {
    eq(picks(s, "Bet $1 on #1", "#1 +3").pos[1], 3);
    s.pos[1] = 1;
    eq(choose(s, "Bet $1 on #1").t, 1);
  });
  test("F8", (s) => {
    s = picks(line(s), "+2 each × 2 · 6", "#5 +3", "#1 +2");
    eq(s.pos[5], 3);
    eq(s.pos[1], 2);
  });
  test("T1", (s) => {
    s.own[2] = 0;
    eq(points(s, "T1"), 0);
    s.own[3] = 0;
    eq(points(s, "T1"), 10);
  });
  test("T2", (s) => {
    eq(player(buy(s)).cash, 8);
    s.own[2] = 0;
    eq(points(s, "T2"), -10);
    finish(s, 2);
    eq(points(s, "T2"), 0);
  }, 2);
  test("T3", (s) => {
    finish(s, 1, 3, 7);
    eq(points(s, "T3"), 0);
    s.own[7] = 0;
    eq(points(s, "T3"), 10);
  });
  test("T4", (s) => {
    s.m[7] = "B";
    s.own[2] = 1;
    s.own[7] = 1;
    s.marks[4].push(4, 7);
    eq(points(s, "T4"), 4);
    eq(points(s, "T4", 1), 8);
    s.own[4] = -1;
    eq(score(s, 1).parts[4], 0);
  });
  test("T5", (s) => {
    eq(points(s, "T5"), 2);
    s.marks[5].push(8);
    eq(points(s, "T5"), 3);
  });
  test("T6", (s) => {
    player(s).h = [1, 4, 6];
    player(s).j = [2, 4, 6];
    eq(points(s, "T6"), 4);
    eq(score(s).parts[2], 10);
  });
  test("T7", (s) => {
    player(s).c = [0, 1, 2, 3, 4, 5, 6, 7, 8, 12];
    eq(points(s, "T7"), 6);
  });
  test("T8", (s) => {
    s.own[1] = s.own[3] = 1;
    finish(s, 1, 8, 3);
    eq(points(s, "T8", 1), 20);
    eq(score(s, 1).parts[0], 70);
    eq(score(s, 1).parts[4], 0);
    eq(score(s).parts[0], 35);
    s.own[8] = -1;
    eq(score(s, 1).parts[0], 50);
  });
  test("H1", (s) => {
    s.pos[1] = 11;
    eq(picks(s, "Helmet #1", "#1 +1").pos[1], 12);
    s.pos[1] = 12;
    eq(choose(s, "Helmet #1").t, 1);
  });
  test("H2", (s) => {
    player(s).j = [1];
    player(s).r = [0, 1];
    s = picks(s, "Helmet #1", "Restore $7 · 2");
    eq(player(s).r.join(), "0");
  });
  test("H3", (s) => {
    player(s).h = [1];
    s = picks(s, "Jersey #1", "Mark #2", "#1 +2");
    eq(s.pos[1], 2);
  });
  test("H4", (s) => {
    s = picks(s, "Into Thin Air · erase on #1", "Erase #6");
    eq(s.marks[1].length, 0);
    eq(player(s).j.length, 0);
  });
  test("H5", (s) => {
    eq(points(s, "H5"), 10);
    player(s).h = player(s).j = [3];
    eq(points(s, "H5"), 0);
  });
  test("H6", (s) => {
    s.pos[1] = 12;
    eq(player(picks(s, "Helmet #1", "Gain $2")).cash, 14);
    finish(s, 1);
    eq(choose(s, "Helmet #1").t, 1);
  });
  test("H7", (s) => {
    s.own[1] = 1;
    s.players[1].cash = 1;
    s = matching(picks(s, "Jersey #1", "Mark #2"), "Steal $1");
    eq(s.players[1].cash, 0);
    eq(player(s).cash, 13);
  });
  test("H8", (s) => {
    player(s).j = [1];
    s = picks(s, "Helmet #1", "Free $2 on #1");
    eq(player(s).b[1], 2);
    eq(player(s).cash, 12);
  });
  test("B1", (s) => {
    eq(player(matching(s, "Bettor Butter · Bet $2 on #1")).b[1], 2);
    s.num = 1;
    assert(!labels(s).some((t) => t.includes("Bettor Butter")));
  }, 2);
  test("B2", (s) => {
    s = matching(s, "Lemonade Stan · Erase A1");
    assert(!player(s).c.includes(0));
  }, 8);
  test("B3", (s) => {
    s = picks(s, "Triple Scoop · $1 × 3", "$1 on #2");
    assert(!labels(s).includes("$1 on #2"));
    s = choose(save(s), "$1 on #7");
    eq(player(s).b.join(), "0,1,1,0,0,0,0,1,0");
    eq(player(s).cash, 9);
  });
  test("B4", (s) => {
    const t = picks(s, "Jersey #1", "Mark #2", "Mark #3");
    eq(t.marks[1].join(), "2,3,6");
    s.marks[1] = [1, 2, 3, 4, 5, 6, 7];
    eq(picks(s, "Jersey #1", "Mark #8").t, 1);
  });
  test("B5", (s) => {
    player(s).h = [1];
    eq(player(picks(s, "Bet $2 on #1", "Gain $1")).cash, 11);
  });
  test("B6", (s) => {
    s.pos[6] = 14;
    s = choose(buy(s), "#6 and #1 +2");
    eq(s.pos[6], 15);
    eq(s.pos[1], 2);
    eq(s.finish.length, 0);
  }, 6);
  test("B7", () => {
    const r = roll(rolling("B7", 7), 7);
    assert(!labels(r).includes("#7 +2"));
    eq(choose(r, "#2 +2").pos[2], 2);
  });
  test("B8", () => {
    let r = rolling("B8", 8, 4);
    r.players[2].cash = 1;
    r = choose(roll(r, 8), "Others lose $2");
    eq(r.players.map((y) => y.cash).join(), "12,10,0,10");
  });
  test("D1", (s) => {
    player(s).c = [1, 2, 3, 4, 8, 12];
    s = picks(
      s,
      "Concession A1 · #8",
      "$7 · 1",
      "Gain $1",
      "$7 · 2",
      "Gain $1",
    );
    eq(player(s).cash, 28);
  }, 8);
  test("D2", (s) => eq(player(picks(line(s), "$7 · 1", "Gain $2")).cash, 21));
  test("D3", (s) => {
    s.pos[1] = 7;
    s = picks(line(s), "−3 · 7", "#1 -4");
    eq(s.pos[1], 3);
  });
  test("D4", (s) => {
    s = matching(choose(line(s), "Free $3 · 5"), "Free $5 on #2");
    eq(player(s).b[2], 5);
    eq(player(s).cash, 12);
  });
  test("D5", (s) => {
    player(s).w = 1;
    eq(player(picks(line(s), "$7 · 1", "Recover a wild")).w, 2);
  });
  test("D6", (s) => {
    s.own[6] = -1;
    let r = picks(line(s), "Free horse · 12", "Take #6", "Gain $6");
    eq(player(r).cash, 18);
    s.die = s.num = 6;
    eq(buy(s, 6).q.length, 0);
    s.own[6] = 0;
    r = picks(line(s), "Free horse · 12", "Take #5");
    eq(r.q.length, 0);
    eq(player(r).cash, 12);
  }, 6);
  test("D7", (s) => {
    player(s).r = [0, 1];
    eq(player(picks(line(s), "$7 · 3", "Gain $7")).cash, 26);
  });
  test("D8", (s) => {
    player(s).b[3] = 5;
    s = picks(line(s), "$7 · 1", "Cash in #3 · $5");
    eq(player(s).b[3], 0);
    eq(player(s).cash, 24);
  });
  test("L1", (s) => {
    s = matching(s, "Strung Along");
    eq(s.pos[1], 1);
    eq(player(s).b[1], 1);
    eq(player(s).cash, 11);
  });
  test("L2", (s) => {
    player(s).cash = 1;
    const last = matching(s, "Bet $4 on #1");
    eq(player(last).cash, 0);
    eq(player(last).b[1], 4);
    s.pos[1] = 1;
    assert(!labels(s).some((t) => t.includes("Bet $4")));
  });
  test("L3", (s) => {
    s.pos[1] = s.pos[4] = 6;
    s = matching(choose(s, "Bet $3 on #1"), "Advance");
    eq(s.pos.join(), "0,7,0,0,7,0,0,0,0");
  });
  test("L4", (s) => {
    s = matching(s, "Bet $4 on #1");
    eq(player(s).cash, 8);
    player(s).b[2] = 6;
    player(s).b[3] = 5;
    finish(s, 3);
    s.pos[2] = 13;
    eq(points(s, "L4"), -8);
  });
  test("L5", (s) => {
    s.pos[2] = s.pos[5] = 7;
    finish(s, 6);
    s = matching(choose(s, "Bet $3 on #1"), "Leaders");
    eq(s.pos[2], 6);
    eq(s.pos[5], 6);
    eq(s.pos[6], 16);
  });
  test("L6", (s) => {
    s.players[1].b[8] = 2;
    s = picks(s, "Bet $1 on #1", "Bet $3 on #8");
    eq(player(s).cash, 8);
    eq(player(s).b[8], 3);
    eq(s.players[1].b[8], 1);
  });
  test("L7", (s) => {
    s = picks(line(s), "$7 · 1", "Free $3 on #8");
    eq(player(s).b[8], 3);
    eq(player(s).cash, 19);
  });
  test("L8", (s) => {
    player(s).j = [1];
    s = picks(s, "Helmet #1", "Bet $2 on #1");
    eq(player(s).b[1], 2);
    eq(player(s).cash, 10);
  });
  test("R1", (s) => {
    s = picks(buy(s), "Set next round’s horse die to #1", "Helmet #1");
    eq(transition(save(s), { type: "roll" }).die, 1);
  });
  test("R2", (s) => {
    s = matching(buy(s), "Half price · Buy #8");
    eq(s.own[8], 0);
    eq(player(s).cash, 0);
  }, 2);
  test("R3", (s) => {
    player(s).w = 0;
    eq(player(choose(buy(s), "Recover 2 wilds")).w, 2);
  }, 3);
  test("R4", (s) => {
    s.own[3] = 0;
    eq(player(choose(buy(s), "Gain $4")).cash, 8);
  }, 4);
  test("R5", (s) => {
    s.own[5] = 1;
    s.own[7] = 0;
    s = buy(s);
    eq(player(s).cash, 0);
    eq(s.players[1].cash, 14);
  });
  test("R6", (s) => {
    const r = matching(s, "Sell #6");
    eq(r.own[6], -1);
    eq(player(r).cash, 18);
    finish(s, 2);
    assert(!labels(s).some((t) => t.includes("Sell")));
  });
  test("R7", (s) => {
    s = picks(buy(s), "Mark jersey #1", "Mark jersey #2");
    eq(player(s).j.join(), "1,2");
    eq(s.marks[1].join(), "6");
    eq(s.marks[2].join(), "5");
  }, 7);
  test("R8", () => {
    const r = roll(rolling("R8 A1", 8), 8);
    eq(player(choose(r, "Gain $2")).cash, 14);
  });
  eq(checked.size, 64);
  // Mixed markets. Execute each decision through the same save/command boundary.
  let s = table("L3 L5 F7");
  s.pos = [0, 2, 2, 3, 3, 4, 4, 4, 4];
  const original = JSON.stringify(s);
  s = picks(s, "Bet $3 on #1", "#1 +3");
  eq(JSON.stringify(transition(save(s), { type: "cancel" })), original);
  s = matching(save(s), "Leaders");
  s = matching(save(s), "Advance");
  eq(s.pos.join(), "0,6,3,3,3,3,3,3,3");
  assert(s.log.some((t) => t.includes("Pay It Forward")));
  s = table("L2 L4");
  eq(player(matching(s, "Dollar Menu")).cash, 11);
  eq(player(matching(s, "Flex Your Quads")).cash, 8);
  s = table("L1 A4");
  player(s).cash = 0;
  s = matching(s, "Strung Along");
  eq(player(s).b[1], 1);
  eq(player(s).cash, 0);
  s = table("D3 F8");
  s.pos.fill(9, 1);
  s = picks(line(s), "−2 each × 2 · 4", "#6 -4");
  eq(s.pos[6], 9);
  s = choose(save(s), "#1 -3");
  eq(s.pos[6], 5);
  eq(s.pos[1], 6);
  s = table("D3 F8", 1, { active: [3, 4] });
  s.pos.fill(6, 1);
  const pending = line(s);
  const shared = view(pending).choices.filter(
    (c) => c.target.kind === "sharedBonus",
  );
  const take = (z) =>
    transition(pending, shared.find((c) => c.target.slot === z).command);
  s = choose(save(choose(take(1), "#4 −4")), "#5 +3");
  eq(s.pos[4], 2);
  eq(s.pos[5], 9);
  s = choose(save(picks(take(4), "#4 +2", "#2 +1")), "#1 +2");
  eq(s.pos.join(), "0,8,7,6,8,6,6,6,6");
  // A legacy save of the shared bonus stored a flag for the first choice.
  s = take(4);
  s.q[0] = ["three", 4, 2, 1];
  eq(choose(save(s), "#1 +1").pos.join(), "0,7,7,6,7,6,6,6,6");
  s = table("B1 B3", 3);
  eq(labels(s).filter((t) => t.includes("Triple Scoop")).length, 1);
  s = table("H3 R7", 7);
  player(s).h = [2];
  s = picks(buy(s), "Mark jersey #2", "Mark jersey #3", "#2 +2");
  eq(s.pos[2], 2);
  eq(s.marks[2].join(), "5");
  console.log(
    checked.size +
      " individual horse powers, mixed markets and pending save checks passed",
  );
};
