module.exports = ({ assert, LS, start, choose, roll, read, vm, cache }) => {
  const { transition, view, storage, context } = LS;
  const race = (o = {}) => start({ market: Array(8).fill("R"), ...o });
  const save = (s) => storage.decode(storage.encode(s, [])).s;
  const pick = (s, kind, horse) =>
    view(s).choices.find(
      (c) => c.target?.kind === kind && c.target.horse === horse,
    );
  const buy = (s, n) => transition(s, pick(s, "buy", n).command);
  const action = (s, kind, horse) =>
    transition(s, pick(s, kind, horse).command);
  const restore = (s) => transition(save(s), { type: "cancel" });
  const labels = (s) =>
    view(s)
      .choices.map((c) => c.label)
      .join("|");
  let total = 0;
  function test(name, fn) {
    try {
      fn();
      total++;
    } catch (e) {
      console.error(name);
      throw e;
    }
  }
  test("Original card data and offline art", () => {
    const base = start({ market: Array(8).fill("L") }),
      a = race();
    assert.equal(JSON.stringify(a.marks), JSON.stringify(base.marks));
    const render = vm.runInNewContext(
      read("ui/helpers.js") +
        "\n" +
        read("ui/barn.js") +
        ';const art={};for(let j=1;j<=8;j++)art["L"+j]="cards/L"+j+".webp";BarnCard.render',
    );
    assert(cache.includes('"ui/barn.css"'));
    for (let j = 1; j <= 8; j++) {
      assert.equal(context(a).price(j), context(base).price(j));
      assert(render(j).includes("cards/L" + j + ".webp"));
      assert(!render(j).includes("undefined"));
    }
  });
  test("Numbers Game defers, survives a save and releases after one round", () => {
    let s = buy(roll(race(), 1), 1);
    assert.equal(s.q[0][0], "R1");
    assert(!choose(s, "Decline").nextHorse);
    s = choose(s, "Set next round’s horse die to #1");
    assert.equal(s.t, 1);
    s = save(choose(s, "Helmet #1"));
    assert.equal(s.nextHorse, 1);
    assert.throws(() => roll(s, 8, 2));
    assert(!storage.valid({ ...s, nextHorse: 5 }));
    let r = transition(s, { type: "roll" });
    assert.equal(r.die, 1);
    assert.equal(
      r.v,
      transition({ ...s, nextHorse: undefined }, { type: "roll" }).v,
    );
    s = roll(s, 1, 3);
    assert.equal(s.pos[1], 4);
    assert.equal(s.pos[6], 2);
    s = choose(choose(s, "Bet $1 on #1"), "Helmet #1");
    assert.equal(roll(save(s), 8).die, 8);
  });
  test("Half Off Sale and nested purchase triggers", () => {
    let original = roll(race(), 2);
    let s = buy(original, 2);
    assert.equal(pick(s, "buy", 8).target.cost, 2);
    assert(!pick(s, "buy", 6));
    assert.equal(choose(s, "Decline").t, 1);
    s = buy(save(s), 7);
    assert.equal(s.players[0].cash, 0);
    assert.equal(s.q[0][0], "R7");
    assert.equal(JSON.stringify(restore(s)), JSON.stringify(original));
  });
  test("Half Off Sale, toll, mixed Apple ability and refund", () => {
    let a = race();
    a.m[6] = "A";
    a.own[5] = 1;
    a.players[0].cash = 16;
    let s = buy(roll(a, 2), 2);
    assert.equal(pick(s, "buy", 6).target.cost, 5);
    assert.equal(buy(s, 6).q[0][0], "A6");
    let b = buy(s, 4);
    assert.equal(b.players[0].cash, 0);
    assert.equal(b.players[1].cash, 14);
    assert.equal(choose(b, "Gain $4").players[0].cash, 4);
    assert.equal(restore(b).players[1].cash, 12);
  });
  test("Loosey Goosey caps recovery at two and at three available", () => {
    for (let w = 0; w <= 3; w++) {
      let a = race();
      a.players[0].w = w;
      let s = buy(roll(a, 3), 3);
      if (w === 3) {
        assert.equal(s.t, 1);
        continue;
      }
      assert.equal(choose(s, "Decline").players[0].w, w);
      assert.equal(choose(s, "Recover 1 wild").players[0].w, w + 1);
      if (w < 2) assert.equal(choose(s, "Recover 2 wilds").players[0].w, w + 2);
      else assert(!labels(s).includes("2 wilds"));
    }
  });
  test("Clip ’N Save includes itself", () => {
    let s = buy(roll(race(), 4), 4);
    assert.equal(choose(s, "Gain $2").players[0].cash, 6);
  });
  test("Tollbooth Tina on the second horse only and before payment", () => {
    let a = race();
    a.own[5] = 1;
    assert.equal(pick(roll(a, 4), "buy", 4).target.cost, 8);
    a.own[8] = 0;
    a.players[0].cash = 9;
    assert(!pick(roll(a, 4), "buy", 4));
    a.players[0].cash = 10;
    let s = buy(roll(a, 4), 4);
    assert.equal(s.players[1].cash, 14);
    assert.equal(s.players[0].cash, 0);
    a.own[7] = 0;
    assert.equal(pick(roll(a, 4), "buy", 4).target.cost, 8);
    a.own[5] = 0;
    a.own[7] = -1;
    a.own[8] = -1;
    assert.equal(pick(roll(a, 4), "buy", 4).target.cost, 8);
  });
  test("Concession horse waives the bank cost, retains fee and triggers", () => {
    let a = race();
    a.own[5] = 1;
    a.own[1] = 0;
    a.players[0].c = [1, 2, 3];
    let s = choose(roll(a, 8), "Concession A1 · #8");
    assert(
      !labels({
        ...s,
        players: [{ ...s.players[0], cash: 1 }, s.players[1]],
      }).includes("Free horse"),
    );
    s = choose(s, "Free horse · 12");
    assert.equal(pick(s, "buy", 4).target.cost, 2);
    s = buy(s, 4);
    assert.equal(s.players[0].cash, 10);
    assert.equal(s.players[1].cash, 14);
    assert.equal(choose(s, "Gain $4").players[0].cash, 14);
  });
  test("Kick the Tires sells at face value, preserving marks", () => {
    let a = race();
    a.own[6] = 0;
    a.marks[6].push(7);
    let s = action(roll(a, 6), "sell", 6);
    assert.equal(s.players[0].cash, 18);
    assert.equal(s.own[6], -1);
    assert(buy(s, 6).marks[6].includes(7));
    a.finish = [3];
    a.pos[3] = 16;
    assert(!pick(roll(a, 1), "sell", 6));
  });
  test("Inventory Check requires two distinct marks and skips normal Jersey actions", () => {
    let a = race();
    a.marks[1] = [1, 2, 3, 4, 5, 6, 7, 8];
    a.players[0].h = [1, 2];
    let s = choose(buy(roll(a, 7), 7), "Mark jersey #1");
    assert(!labels(s).includes("Decline"));
    assert(!pick(s, "jersey", 1));
    s = choose(save(s), "Mark jersey #2");
    assert.equal(s.t, 1);
    assert.equal(s.players[0].j.length, 2);
    assert.equal(JSON.stringify(s.marks), JSON.stringify(a.marks));
    assert.equal(context(s).score(s.players[0]).parts[2], 10);
  });
  test("Inventory Check triggers Jockey Convention for each set", () => {
    let a = race({ active: [0, 1] });
    a.players[0].h = [1, 2];
    let s = choose(
      choose(buy(roll(a, 7), 7), "Mark jersey #1"),
      "Mark jersey #2",
    );
    assert.equal(s.q.length, 2);
    assert.equal(choose(choose(s, "Circle for $7"), "Gain $5").t, 1);
  });
  test("Capital Gains at the owner's turn, never for a wild", () => {
    let a = race();
    a.own[8] = 1;
    a.own[3] = 1;
    let s = roll(a, 8);
    assert(!s.q.length);
    s = choose(s, "Helmet #8");
    assert.equal(s.q[0][0], "R8");
    s = choose(save(s), "Gain $2");
    assert.equal(s.players[1].cash, 14);
    assert.equal(s.t, 1);
    assert(!s.done);
    assert.equal(choose(s, "Helmet #8").phase, "roll");
    let wild = transition(choose(roll(a, 3), "Helmet #3"), {
      type: "wild",
      horse: 8,
    });
    assert(!wild.q.length);
    assert.equal(wild.players[1].cash, 12);
  });
  console.log(total + " Barn scenarios passed");
};
