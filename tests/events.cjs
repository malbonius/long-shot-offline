// The expansion rules card and eight event scans. Exercise decisions and
// saves across the same boundary as taps, including combinations with powers.
module.exports = ({ assert, LS, start, choose, roll, cache, fs, base }) => {
  const { transition, context, storage, view } = LS;
  const eq = assert.equal,
    json = JSON.stringify;
  const save = (s) => storage.decode(storage.encode(s, [])).s;
  const picks = (s, ...labels) => labels.reduce(choose, s);
  const labels = (s) => view(s).choices.map((c) => c.label);
  const slots = (s, kind = "sharedBonus") =>
    view(s)
      .choices.filter((c) => c.target?.kind === kind)
      .map((c) => c.target.slot);
  const by = (s, kind, slot) => {
    const choice = view(s).choices.find(
      (c) => c.target?.kind === kind && c.target.slot === slot,
    );
    assert(
      choice,
      "Missing " + kind + " " + slot + " in " + labels(s).join("/"),
    );
    return transition(s, choice.command);
  };
  const shared = (s, slot) => by(s, "sharedBonus", slot);
  const earned = (s) => choose(s, "Concession A1 · #8");
  function line(pair = [3, 4], double = false) {
    const s = start({ active: pair });
    s.players[0].c = double ? [1, 2, 3, 4, 8, 12] : [1, 2, 3];
    return roll(s, 8);
  }
  const done = (s, ...horses) => {
    s.finish = horses;
    horses.forEach((j) => (s.pos[j] = 16));
  };
  const score = (s) => context(s).score(s.players[0]);
  let checked = 0;
  function test(name, fn) {
    try {
      fn();
      checked++;
    } catch (err) {
      console.error(name);
      throw err;
    }
  }
  test("Event setup and cache", () => {
    for (const f of ["ui/events.css", "assets/track-events.jpg"]) {
      assert(cache.includes('"' + f + '"'));
      assert(fs.statSync(base + "/" + f).size > 500);
    }
    for (const active of [[0], [1, 1], [1, 2, 3], [-1, 0], [1, "2"], [5, 8]])
      assert.throws(() => start({ active }));
    for (const mud of [2, 3.5, 12])
      assert.throws(() => start({ active: [6, 5], mud }));
    for (const luck of [[2], [1, 9], [0, 2], [4, 2.5]])
      assert.throws(() => start({ active: [2, 3], luck }));
    assert(!storage.valid({ ...start(), events: [1] }));
    eq(
      save(start({ active: [2, 6], luck: [8, 8], mud: 11 })).luck.join(),
      "8,8,3,4",
    );
  });
  test("Jockey Convention awards only the circled pair at scoring", () => {
    const r = roll(start({ active: [0, 1] }), 2);
    r.players[0].j = [2];
    r.own[5] = 0;
    r.m[5] = "H";
    const q = choose(r, "Helmet #2");
    eq(json(transition(save(q), { type: "cancel" })), json(r));
    const a = choose(q, "Gain $5"),
      b = choose(q, "Circle for $7");
    eq(a.players[0].cash, 17);
    eq(score(a).parts[2], 0);
    eq(b.players[0].cash, 12);
    eq(score(b).parts[2], 7);
    eq(score(a).parts[4], 0);
    eq(score(b).parts[4], 0);
  });
  test("Off the Menu blocks only the two personal slots", () => {
    const r = earned(line([1, 3]));
    eq(slots(r, "bonus").join(), "0,1,2,4,5,7,8,9,10,11");
    eq(slots(r).join(), "0,1,2,3,4,5,6,7");
    r.m[2] = "H";
    r.own[2] = 0;
    r.players[0].j = [1];
    r.players[0].r = [0];
    r.used = [2, 4];
    const q = choose(by(r, "bonus", 9), "Helmet #1");
    eq(slots(q, "restore").join(), "0,9");
    eq(choose(q, "Restore $7 · 1").used.join(), "2,4");
  });
  test("Duplicate Lucky Numbers, finished horse and wilds", () => {
    const s = start({ count: 4, active: [2, 0], luck: [4, 4, 1, 4] });
    done(s, 4);
    const r = roll(s, 4, 2);
    eq(r.players.map((y) => y.cash).join(), "13,13,12,13");
    eq(r.pos[2], 1);
    const t = transition(r, { type: "wild", horse: 1 });
    eq(t.players.map((y) => y.cash).join(), "13,13,12,13");
    eq(save(t).log.filter((l) => l.includes("Lucky Number")).length, 3);
  });
  test("Numbers Game skips roll triggers for exactly one round", () => {
    const s = start({ active: [2, 7], luck: [1, 1] });
    s.m[1] = "R";
    s.pos[1] = 0;
    let r = picks(
      roll(s, 1),
      "Buy #1 · $10",
      "Set next round’s horse die to #1",
      "Helmet #1",
    );
    r.pos.fill(3, 1);
    eq(r.players[0].cash, 3);
    eq(r.players[1].cash, 13);
    r = roll(save(r), 1, 2);
    eq(r.pos[1], 5);
    eq(r.pos[6], 4);
    eq(r.players[1].cash, 13);
    eq(r.fixedHorse, true);
    r = picks(r, "Bet $1 on #1", "Helmet #1");
    r = roll(r, 1, 1);
    eq(r.players[0].cash, 4);
    eq(r.fixedHorse, false);
  });
  test("Bank uses the die face after a Comeback, once per hand", () => {
    for (const v of [1, 2, 3]) {
      let r = roll(start({ active: [4, 7], count: 4 }), 1, v);
      eq(r.pos[1], v + 1);
      for (let i = 0; i < 4; i++) r = by(r, "bank");
      eq(r.phase, "roll");
      assert(r.players.every((p) => p.cash === 12 + v));
    }
  });
  test("A bank choice cannot create a fake wild destination", () => {
    const r = roll(start({ active: [4, 7] }), 1);
    r.players[0].j = [2];
    r.players[0].h = [2];
    r.players[0].c = [7, 8];
    done(r, 2);
    assert(!view(r).wilds.includes(2));
    assert(labels(r).some((l) => l.includes("Bank")));
  });
  test("New Concession cash belongs to the hand, marks to the table", () => {
    const s = line();
    s.players[1].c = [1, 2, 3];
    s.own[2] = 0;
    s.m[2] = "D";
    const r = shared(earned(s), 0);
    eq(r.players[0].cash, 21);
    eq(r.players[0].r.length, 0);
    eq(r.t, 1);
    assert(!slots(earned(save(r))).includes(0));
    eq(r.players[1].cash, 12);
  });
  test("Two lines can mix a personal and a shared bonus", () => {
    const r = shared(earned(line([1, 3], true)), 0);
    assert(!slots(r).includes(0));
    eq(by(save(r), "bonus", 0).players[0].cash, 28);
  });
  test("Both pairs of movement spaces are independent, distinct and ordered", () => {
    const s = line([1, 3], true);
    s.pos.fill(5, 1);
    let r = choose(shared(earned(s), 1), "#7 −2");
    assert(!labels(r).includes("#7 +2"));
    eq(r.pos[7], 5);
    eq(json(transition(save(r), { type: "cancel" })), json(s));
    r = choose(save(r), "#1 +2");
    eq(r.pos[7], 3);
    eq(r.pos[1], 7);
    assert(!slots(r).includes(1));
    assert(slots(r).includes(5));
    r = picks(shared(r, 5), "#1 −2", "#7 +2");
    eq(r.pos[7], 5);
    eq(r.pos[1], 5);
    eq(r.used.join(), "1,5");
  });
  test("Both free bet slots require two different legal horses", () => {
    const s = line([3, 4], true);
    s.pos.fill(12, 1);
    done(s, 7);
    s.players[0].h = [2, 7];
    assert(!slots(earned(s)).includes(2));
    assert(!slots(earned(s)).includes(6));
    s.players[0].h.push(4);
    let r = choose(shared(earned(s), 2), "#2");
    eq(labels(r).join(), "#4");
    r = choose(save(r), "#4");
    eq(r.players[0].b[2], 2);
    r = picks(shared(r, 6), "#4", "#2");
    eq(r.players[0].b[4], 3);
    eq(r.players[0].cash, 12);
  });
  test("Paid shared bonuses require funds, jerseys and legal secondary bars", () => {
    const s = earned(line());
    s.players[0].cash = 1;
    assert(!slots(s).includes(3));
    assert(!slots(s).includes(7));
    s.players[0].cash = 2;
    assert(slots(s).includes(7));
    assert(!slots(s).includes(3));
    s.players[0].cash = 3;
    s.players[0].j = [1, 2, 3, 4, 5, 6];
    s.marks[7] = [1, 2, 3, 4, 5, 6, 7, 8];
    assert(!slots(s).includes(7));
    assert(slots(s).includes(3));
    s.players[0].h = [1, 2, 3, 4, 5, 6, 7, 8];
    assert(!slots(s).includes(3));
  });
  test("Helmet and jersey bonus resolves its set and movement bar", () => {
    const s = line([0, 3]);
    let r = picks(shared(earned(s), 3), "Helmet #1", "Jersey #1", "Mark #3");
    eq(r.q[0][0], "circle");
    eq(r.players[0].cash, 9);
    eq(json(transition(save(r), { type: "cancel" })), json(s));
    r = choose(r, "Circle for $7");
    eq(score(r).parts[2], 7);
    eq(r.marks[1].join(), "3,6");
  });
  test("Both purchased jerseys can trigger Double Crosser", () => {
    const s = line();
    s.own[4] = 0;
    s.m[4] = "B";
    let r = picks(shared(earned(s), 7), "Jersey #1", "Mark #2", "Mark #3");
    assert(!labels(r).includes("Jersey #1"));
    eq(r.players[0].cash, 10);
    r = picks(save(r), "Jersey #3", "Mark #2", "Decline");
    eq(r.marks[1].join(), "2,3,6");
    eq(r.marks[3].join(), "1,2");
  });
  test("Three advances resolve only once all targets are selected", () => {
    const s = line([3, 5]);
    s.pos.fill(4, 1);
    s.pos[5] = s.pos[6] = 5;
    let r = picks(shared(earned(s), 4), "#7 +1", "#1 +1");
    eq(r.pos.join(), s.pos.join());
    assert(!labels(r).includes("#1 +1"));
    r = choose(save(r), "#3 +1");
    eq(r.pos[1], 6);
    eq(r.pos[3], 6);
    eq(r.pos[7], 6);
  });
  test("Narrow Track allows a player move to finish but never a fourth", () => {
    const s = start({ active: [5, 1] });
    s.pos[1] = 14;
    s.pos[2] = s.pos[3] = 15;
    s.own[8] = 0;
    s.m[8] = "A";
    const r = choose(roll(s, 1), "Helmet #1");
    eq(r.finish.join(), "1");
    s.pos[1] = 13;
    const t = choose(roll(s, 1), "Helmet #1");
    eq(choose(t, "#1 +1").finish.join(), "1");
    done(s, 4, 5, 6);
    context(s).move(1, 2);
    eq(s.pos[1], 15);
    eq(s.finish.length, 3);
  });
  test("Narrow Track animates the landing before the extra step", () => {
    const s = start({ active: [5, 0] });
    s.pos[1] = 7;
    s.pos[2] = s.pos[3] = 4;
    s.pos[4] = s.pos[5] = 5;
    const moves = [];
    context(s, (m) => moves.push(m)).move(1, -3);
    eq(s.pos[1], 5);
    eq(moves.map((m) => m.to).join(), "4,5");
    eq(moves[1].event, "Narrow Track");
    context(s).move(1, 0);
    eq(s.pos[1], 5);
  });
  test("Mud pit is compulsory in either direction, including a crowded pit", () => {
    for (const mud of [3, 5, 11]) {
      const s = start({ active: [5, 6], mud });
      s.pos[2] = s.pos[3] = mud;
      for (const d of [1, -1]) {
        s.pos[1] = mud - 2 * d;
        context(s).move(1, 3 * d);
        eq(s.pos[1], mud);
        context(s).move(1, d);
        eq(s.pos[1], mud + d);
      }
    }
  });
  test("Mud stops the rolled move but a later self-mark can move again", () => {
    const s = start({ active: [6, 7], mud: 5 });
    s.pos.fill(3, 1);
    s.marks[1] = [1];
    const r = roll(s, 1, 2);
    eq(r.pos[1], 6);
    assert(r.summary.includes("Muddy Track"));
  });
  test("Comeback applies only to the rolled last horse and can finish", () => {
    const s = start({ active: [7, 4] });
    s.pos.fill(14, 1);
    const r = roll(s, 1, 1);
    eq(r.pos[1], 16);
    eq(r.pos[6], 15);
    eq(r.finish.join(), "1");
    s.pos[6] = 2;
    const other = roll(s, 1, 1);
    eq(other.pos[1], 15);
    eq(other.pos[6], 3);
  });
  console.log(checked + " Track Event scenarios passed");
};
