// Fixed positions from the supplied booklet, starting cards and player aid.
module.exports = function run({ assert, LS, start, choose, roll }) {
  const { context, transition, view, storage } = LS;
  let checks = 0;
  const test = (name, fn) => {
    try {
      fn();
      checks++;
    } catch (error) {
      console.error(name);
      throw error;
    }
  };
  const labels = (s) => view(s).choices.map((o) => o.label);
  const option = (s, kind) =>
    view(s).choices.some((o) => o.target?.kind === kind);
  const N = [1, 2, 3, 4, 5, 6, 7, 8];
  const checkpoint = (s) => storage.decode(storage.encode(s, [])).s;
  const pending = (s, ...q) => ({ ...s, q, done: true });
  const json = JSON.stringify;
  const active = (r) => context(r).i;
  const finish = (s, list) => {
    s.finish = list;
    for (const j of list) s.pos[j] = 16;
  };
  test("All starting card marks, stakes and cash", () => {
    const cards = [
      [[0, 7, 10, 13], 3, 2, 7, 4],
      [[3, 6, 9, 12], 2, 2, 5, 4],
      [[1, 6, 8, 15], 4, 2, 8, 4],
      [[3, 5, 8, 14], 3, 3, 5, 3],
      [[0, 5, 11, 14], 1, 2, 6, 4],
      [[1, 4, 10, 15], 1, 3, 8, 3],
      [[2, 4, 11, 13], 2, 3, 7, 3],
      [[2, 7, 9, 12], 4, 3, 6, 3],
    ];
    cards.forEach(([marks, a, b, c, d], j) => {
      const p = start({ deals: [j + 1, 0] }).players[0];
      assert.equal(json(p.c), json(marks));
      assert.equal(p.b[a], b);
      assert.equal(p.b[c], d);
      assert.equal(
        p.b.reduce((x, y) => x + y),
        6,
      );
      assert.equal(p.w, 3);
      assert.equal(p.cash, 12);
    });
    for (let t = 0; t < 40; t++)
      assert.equal(
        new Set(
          start({ count: 4, deals: [0, 0, 1, 7] }).players.map((y) => y.d),
        ).size,
        4,
      );
  });
  test("Printed secondary marks on all eight cards", () => {
    const marks = [[6], [5], [1], [2], [1, 4], [2, 3], [1, 3], [2, 4]];
    N.forEach((k) => {
      const s = roll(start(), k, 3);
      N.forEach((j) =>
        assert.equal(s.pos[j], k === j ? 3 : Number(marks[k - 1].includes(j))),
      );
    });
  });
  test("Primary precedes all secondary steps, including the rolled horse itself", () => {
    let s = start();
    s.pos[6] = 12;
    s.marks[6] = [6, 3, 2];
    s.pos[2] = s.pos[3] = 15;
    s = roll(s, 6, 3);
    assert.equal(s.finish.join(","), "2,3,6");
    s = start();
    s.pos[6] = s.pos[3] = s.pos[2] = s.pos[1] = 15;
    s.marks[6] = [3, 2, 1];
    s = roll(s, 6, 2);
    assert.equal(s.finish.join(","), "6,1,2");
    assert.equal(s.pos[3], 15);
  });
  test("Before start, final space, and finished horse restrictions", () => {
    let s = start();
    context(s).move(2, -3);
    assert.equal(s.pos[2], 0);
    s.pos[2] = 14;
    context(s).move(2, 3);
    assert.equal(s.pos[2], 15);
    s = roll(s, 2, 1);
    context(s).move(2, -2);
    assert.equal(s.pos[2], 16);
    assert(!option(s, "buy"));
    assert(!option(s, "bet"));
    assert(option(s, "helmet"));
    assert(option(s, "jersey"));
  });
  test("No Bet boundary, free bets, helmets and buying", () => {
    let s = start();
    s.pos[1] = 10;
    s = roll(s);
    assert(option(s, "bet"));
    s.pos[1] = 12;
    assert(!option(s, "bet"));
    assert(option(s, "buy"));
    assert(!labels(pending(s, ["free"])).includes("Free $3 on #1"));
    s.players[0].h = [1];
    assert(option(s, "bet"));
    assert(!option(s, "helmet"));
    const free = choose(pending(s, ["free"]), "Free $3 on #1");
    assert.equal(free.players[0].cash, 12);
    assert.equal(free.players[0].b[1], 3);
    finish(s, [1]);
    assert(!option(s, "bet"));
    assert(!labels(pending(s, ["free"])).includes("Free $3 on #1"));
  });
  test("Bet cap and stacking, cash and ownership", () => {
    const s = roll(start(), 3);
    s.players[0].cash = 2;
    assert.equal(
      view(s).choices.filter((c) => c.target.kind === "bet").length,
      2,
    );
    const t = choose(s, "Bet $2 on #3");
    assert.equal(t.players[0].cash, 0);
    assert.equal(t.players[0].b[3], 4);
    assert(!option(s, "buy"));
    s.players[0].cash = 8;
    const owned = choose(s, "Buy #3 · $8");
    assert.equal(owned.own[3], 0);
    assert(!option(owned, "buy"));
    assert.equal(owned.players[0].cash, 0);
  });
  test("Wild replacement does not trigger a rolled-number ability", () => {
    const s = start();
    s.own[2] = 0;
    const w = transition(roll(s, 1), { type: "wild", horse: 2 });
    assert.equal(w.die, 1);
    assert.equal(w.num, 2);
    assert.equal(w.players[0].cash, 12);
    assert.equal(w.q.length, 0);
    assert.equal(w.players[0].w, 2);
    assert(!option(w, "recover"));
    assert.throws(() => transition(w, { type: "wild", horse: 3 }));
    assert(labels(roll(s, 2)).includes("Gain $2"));
  });
  test("Wild recovery is an alternative action, never a fourth wild", () => {
    let s = roll(start());
    assert(!option(s, "recover"));
    s.players[0].w = 2;
    assert(option(s, "bet"));
    s = choose(s, "Recover one wild");
    assert.equal(s.players[0].w, 3);
    assert.equal(active(s), 1);
  });
  test("A wild cannot be spent on a blocked number", () => {
    let s = start();
    finish(s, [1, 2]);
    const y = s.players[0];
    y.c = [5, 6, 7, 8, 13];
    y.j = [1, 2];
    y.h = [1, 2];
    s = roll(s, 1);
    assert(!view(s).wilds.includes(2));
    assert(!labels(s).includes("Wild #2"));
    assert.throws(() => transition(s, { type: "wild", horse: 2 }));
    assert(!labels(s).includes("Pass"));
    assert(labels(s).includes("Wild #3"));
    y.w = 0;
    s.players[0].w = 0;
    assert.equal(labels(s).join(","), "Recover one wild");
  });
  test("Jersey marks are unique and can include their own number", () => {
    let s = choose(roll(start(), 6), "Jersey #6");
    assert(!labels(s).includes("Mark #2"));
    s = choose(s, "Mark #6");
    assert.equal(s.marks[6].join(","), "2,3,6");
    assert.equal(s.pos[6], 1);
    assert.equal(s.players[0].j.join(","), "6");
  });
  test("Two lines give two separate rewards", () => {
    let s = roll(start(), 8);
    s.players[0].c = [1, 2, 3, 4, 8, 12];
    s = choose(s, "Concession A1 · #8");
    assert.equal(s.q.length, 2);
    s = choose(s, "$7 · 1");
    assert(!labels(s).includes("$7 · 1"));
    assert.equal(active(s), 0);
    s = choose(s, "$7 · 2");
    assert.equal(s.players[0].cash, 26);
    assert.equal(active(s), 1);
  });
  test("All 12 concession slots, plus no-target filtering", () => {
    const s = pending(roll(start()), ["bonus"]);
    assert.equal(labels(s).length, 12);
    const selections = [
      "move",
      "free",
      "move",
      "move",
      "free",
      "move",
      "helmet",
      "jersey",
      "buy",
    ];
    selections.forEach((effect, j) =>
      assert.equal(choose(s, labels(s)[3 + j]).q[0][0], effect),
    );
    N.forEach((j) => {
      s.own[j] = 0;
      s.pos[j] = 12;
    });
    s.players[0].j = N;
    assert(!labels(s).includes("Free horse · 12"));
    assert(!labels(s).includes("Free $3 · 5"));
    assert(!labels(s).includes("Jersey · 11"));
  });
  test("Concession purchase gives the free horse and triggers When Bought", () => {
    let s = choose(pending(roll(start()), ["buy"]), "Take #6");
    assert.equal(s.players[0].cash, 12);
    assert.equal(s.own[6], 0);
    assert.equal(s.q[0][0], "A6");
    s = choose(s, "Decline");
    assert.equal(active(s), 1);
  });
  test("Two-horse movement is atomic, ordered, distinct and reloadable", () => {
    let s = pending(roll(start()), ["move", 2, 0]);
    s = choose(s, "#8 +2");
    assert.equal(s.pos[8], 0);
    assert(!labels(s).includes("#8 +2"));
    s = choose(checkpoint(s), "#3 +2");
    assert.equal(s.pos[8], 2);
    assert.equal(s.pos[3], 2);
    assert(s.log[0].includes("#8 · 0 → 2"));
    assert(s.log[1].includes("#3 · 0 → 2"));
  });
  test("Older saves that already moved the first horse do not repeat it", () => {
    const s = pending(roll(start()), ["move", 2, 8]);
    s.pos[8] = 2;
    const t = choose(storage.decode(json({ format: 2, s, h: [] })).s, "#3 +2");
    assert.equal(t.pos[8], 2);
    assert.equal(t.pos[3], 2);
  });
  test("Numerical order changes the outcome with Narrow Track", () => {
    let s = pending(roll(start({ active: [5, 0] })), ["move", 2, 0]);
    s.pos[1] = 2;
    s.pos[2] = 4;
    s.pos[7] = 4;
    s = choose(choose(s, "#7 +2"), "#1 +2");
    assert.equal(s.pos[1], 5);
    assert.equal(s.pos[7], 6);
  });
  test("Rotation and the final round for every player count", () => {
    for (const count of [2, 3, 4]) {
      let s = roll(start({ count }));
      for (let j = 0; j < count; j++) {
        assert.equal(active(s), j);
        s = choose(s, "Helmet #1");
      }
      assert.equal(s.phase, "roll");
      assert.equal(active(s), 1);
      s.pos[6] = s.pos[2] = s.pos[3] = 15;
      s = roll(s, 6);
      for (let j = 0; j < count; j++) {
        assert.equal(s.phase, "act");
        assert.equal(active(s), (j + 1) % count);
        s = choose(s, "Helmet #6");
      }
      assert.equal(s.phase, "score");
      assert.throws(() => roll(s));
    }
  });
  test("Scoring example on printed page 12", () => {
    const s = start();
    finish(s, [7, 5, 4]);
    s.pos[1] = 12;
    s.own[4] = 0;
    const y = s.players[0];
    y.cash = 4;
    y.j = [1, 2, 4];
    y.h = [2, 4, 7, 8];
    y.b = [0, 6, 5, 0, 5, 0, 0, 6, 3];
    const scored = context(s).score(y);
    assert.equal(scored.total, 109);
    assert.equal(scored.parts.join(","), "15,80,10,4,0");
    assert.equal(
      scored.tickets.map((t) => t.returnValue).join(","),
      "6,0,20,54,0",
    );
  });
  test("Purses and odds for each horse, all podium positions", () => {
    for (const j of N)
      for (let rank = 0; rank < 3; rank++) {
        let s = start(),
          order = N.filter((k) => k !== j).slice(0, 2);
        order.splice(rank, 0, j);
        finish(s, order);
        s.own[j] = 0;
        let y = s.players[0];
        y.b = Array(9).fill(0);
        y.b[j] = 2;
        const row = context(s).score(y);
        assert.equal(row.parts[0], [35, 25, 15][rank]);
        assert.equal(
          row.parts[1],
          2 * ([5, 5, 6, 6, 7, 7, 9, 9][j - 1] - rank),
        );
      }
  });
  test("Break equal totals by the best owned finisher", () => {
    const s = start();
    finish(s, [1, 2, 3]);
    s.phase = "score";
    s.own[3] = 0;
    s.own[2] = 1;
    s.players.forEach((p) => (p.b = Array(9).fill(0)));
    s.players[0].cash = 22;
    const rows = view(s).standings;
    assert.equal(rows[0].total, rows[1].total);
    assert.equal(rows[0].y, s.players[1]);
  });
  console.log(checks, "core rule scenarios passed");
};
