"use strict";
module.exports = ({ assert, LS, start, choose, roll }) => {
  const { transition, storage, view } = LS;
  const save = (s) => storage.decode(storage.encode(s, [])).s;
  const blocked = (s) => {
    for (const cmd of [
      { type: "roll" },
      { type: "roll", horse: 5, distance: 1 },
    ])
      assert.throws(() => transition(s, cmd));
  };
  const podium = (s, ...ids) => {
    s.finish = ids;
    ids.forEach((j) => (s.pos[j] = 16));
    return s;
  };
  const allowed = (s, kind) =>
    view(s).choices.some((c) => c.target.kind === kind);
  // A primary crossing locks third place. Later secondary movement still
  // carries #5 past the red line. Test every starting seat and player count.
  let orders = 0;
  for (const count of [2, 3, 4])
    for (let lead = 0; lead < count; lead++) {
      let s = podium(start({ count }), 7, 8);
      s.round = lead + 1;
      s.pos[1] = s.pos[2] = 15;
      s.pos[5] = 11;
      s.marks[1] = [2, 5];
      s = roll(s, 1, 3);
      assert.equal(s.finish.join(), "7,8,1");
      assert.equal(s.pos[2], 15);
      assert.equal(s.pos[5], 12);
      for (let turn = 0; turn < count; turn++) {
        s = save(s);
        assert.equal(s.phase, "act");
        assert.equal(view(s).player, (lead + turn) % count);
        assert.equal(s.round, lead + 1);
        blocked(s);
        assert(!allowed(s, "bet") && !allowed(s, "buy"));
        s = choose(s, "Helmet #1");
      }
      assert.equal(save(s).phase, "score");
      blocked(s);
      assert.equal(s.players[1].b[5], 4);
      assert.equal(
        view(s).standings.find((row) => row.y === s.players[1]).parts[1],
        6, // Both unfinished horses pay once. $2 on #2 and $4 on #5.
      );
      assert(!storage.valid({ ...s, phase: "roll", t: 0 }));
      assert(!storage.valid({ ...s, phase: "score", t: 0 }));
      blocked({ ...s, phase: "roll", t: 0 });
      assert.equal(
        s.log.filter((line) => line.includes("Final round")).length,
        1,
      );
      orders++;
    }
  // Finished horse rolled. A self-mark cannot give it another place.
  let s = podium(start(), 1, 2);
  s.marks[1] = [1, 3, 4, 5];
  s.pos[3] = s.pos[4] = 15;
  s = roll(s, 1, 2);
  assert.equal(s.finish.join(), "1,2,3");
  assert.equal(s.pos[4], 15);
  assert.equal(s.pos[5], 1);
  s = choose(s, "Helmet #1");
  const before = s;
  s = transition(s, { type: "wild", horse: 6 });
  s = choose(s, "Jersey #6");
  blocked(s);
  assert.equal(s.phase, "act");
  assert.equal(s.die, 1);
  assert.deepEqual(transition(save(s), { type: "cancel" }), before);
  s = choose(save(s), "Mark #6");
  assert.equal(s.phase, "score");
  blocked(s);
  // A double line has two rewards. Scoring waits for both even on the last hand.
  s = podium(start(), 6, 7);
  s.pos[8] = 15;
  s.players[1].c = [1, 2, 3, 4, 8, 12];
  s = choose(roll(s, 8, 1), "Helmet #8");
  s = choose(s, "Concession A1 · #8");
  s = choose(s, "$7 · 1");
  blocked(s);
  assert.equal(s.phase, "act");
  s = choose(save(s), "$7 · 2");
  assert.equal(s.phase, "score");
  assert.equal(s.players[1].cash, 26);
  // Numbers Game can be set before Narrow Track causes the third finish
  // during another hand's action. The queued die must then be discarded.
  s = podium(start({ count: 3, active: [5, 4] }), 6, 7);
  s.m[1] = "R";
  s.own[8] = 1;
  s.pos[1] = 12;
  s.pos[2] = s.pos[3] = 15;
  s = choose(roll(s, 1, 2), "Buy #1 · $10");
  s = choose(s, "Set next round’s horse die to #1");
  assert.equal(s.nextHorse, 1);
  s = choose(choose(s, "Helmet #1"), "#1 +1");
  assert.equal(s.finish.join(), "6,7,1");
  assert(!s.nextHorse);
  assert.equal(view(s).player, 2);
  blocked(s);
  s = choose(save(s), "Bank Grand Opening · +$2");
  assert.equal(s.phase, "score");
  // Buying Numbers Game after a secondary finish cannot schedule another roll.
  s = podium(start(), 2, 3);
  s.pos[6] = 15;
  s.m[1] = "R";
  s = choose(roll(s, 1, 1), "Buy #1 · $10");
  assert(!s.nextHorse && !s.q.length && s.t === 1);
  blocked(s);
  // A target die on Roland's final turn selects a card and can pay Lucky
  // Number. It cannot trigger race movement, including The Comeback Kid.
  s = podium(start({ solo: true, active: [2, 7], luck: [7, 7] }), 2, 3);
  s.pos[1] = 14;
  s.own[4] = 1;
  s = transition(s, { type: "roll", horse: 1, distance: 3, extra: 7 });
  s = choose(s, "Helmet #1");
  assert.equal(s.phase, "roland");
  blocked(s);
  const result = transition(save(s), { type: "roland" });
  assert.equal(result.phase, "score");
  assert.equal(result.round, 1);
  assert.equal(result.pos.join(), s.pos.join());
  assert(result.marks[7].includes(4));
  assert.equal(result.players[0].cash, 13);
  assert.equal(result.players[1].cash, 21);
  assert.equal(result.lastRoland.horse, 1);
  assert.equal(result.lastRoland.extra, 7);
  assert.throws(() => transition(result, { type: "roland" }));
  blocked(result);
  // Final paid extra bet must respect funds, finished horses and helmet.
  for (const cash of [0, 1, 2, 4]) {
    s = podium(start(), 2, 3);
    s.pos[6] = 15;
    s.pos[1] = 12;
    s.m[4] = "F";
    s.own[4] = 1;
    s.players[1].cash = cash;
    s = choose(choose(roll(s, 1), "Helmet #1"), "Helmet #1");
    assert.equal(
      view(s).choices.filter((c) => c.target.kind === "bet").length,
      Math.min(cash, 2),
    );
    const stake = Math.min(cash, 2);
    s = choose(save(s), cash ? "Bet $" + stake + " on #1" : "Continue");
    assert.equal(s.players[1].cash, cash - stake);
    assert.equal(s.players[1].b[1], stake);
    assert.equal(s.phase, "score");
  }
  s = podium(start(), 2, 3);
  s.pos[1] = 15;
  s.m[4] = "F";
  s.own[4] = 0;
  s = choose(roll(s, 1), "Helmet #1");
  assert(!allowed(s, "bet"));
  assert(!storage.valid({ ...start(), phase: "score", t: 2 }));
  console.log(
    "Final round passed for",
    orders,
    "seating orders, primary and secondary finishes, queued choices, event crossings, solo, saves and blocked rolls",
  );
};
