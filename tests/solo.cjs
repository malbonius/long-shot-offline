"use strict";
module.exports = ({ assert, LS, start, cache, fs, base, pairs, markets }) => {
  const { transition, view, storage, solo } = LS;
  const race = (options = {}) => start({ ...options, solo: true });
  assert(cache.includes('"assets/soloSheet.jpg"'));
  assert(fs.statSync(base + "/assets/soloSheet.jpg").size > 10000);
  const first = race({ count: 4 });
  assert.equal(first.players.length, 2);
  const [human, roland] = first.players;
  assert.equal(human.cash, 12);
  assert.equal(roland.name, "Roland Wright");
  assert.equal(roland.cash, 20);
  assert.equal(roland.b.join(), start().players[1].b.join());
  assert.equal(
    roland.c.length + roland.h.length + roland.j.length + roland.w,
    0,
  );
  assert.throws(() => race({ deals: [2, 2] }));
  assert.throws(() => transition(first, { type: "roland" }));
  assert.throws(() =>
    transition(start(), { type: "roll", horse: 1, distance: 3, extra: 1 }),
  );
  function ready(cell) {
    const z = race();
    Object.assign(z, {
      phase: "roland",
      t: 1,
      die: cell % 10,
      num: cell % 10,
      v: Math.floor(cell / 10),
      done: true,
      pos: [0, 0, 6, 10, 9, 8, 10, 8, 5],
      own: [-1, -1, 1, -1, 1, 0, -1, 0, -1],
    });
    z.players[1].b = [0, 0, 0, 0, 4, 0, 4, 0, 0];
    z.players[0].b = [0, 0, 0, 0, 0, 0, 0, 0, 6];
    return z;
  }
  const act = (z, extra) => transition(z, { type: "roland", extra });
  const examples = {
    11: [12, (z) => z.own[3] === 1],
    12: [10, (z) => z.own[1] === 1],
    13: [12, (z) => z.own[3] === 1],
    14: [24],
    15: [16, (z) => z.own[8] === 1, 8],
    16: [20, (z) => z.marks[7].includes(4), 7],
    17: [16, (z) => z.own[8] === 1, 8],
    18: [16, (z) => z.own[8] === 1, 8],
    21: [18, (_, y) => y.b[3] === 2],
    22: [17, (_, y) => y.b[4] === 7],
    23: [18, (_, y) => y.b[2] === 1 && y.b[4] === 5],
    24: [20, (_, y) => y.b[7] === 2, 7],
    25: [16, (_, y) => y.b[3] === 2 && y.b[6] === 6],
    26: [20, (_, y) => y.b[2] === 1 && y.b[4] === 5],
    27: [20, (z) => z.pos[5] === 6 && z.pos[7] === 8],
    28: [20, (z) => z.pos[8] === 3],
    31: [20, (z) => z.marks[7].join() === "1,3,4", 7],
    32: [21, (z) => z.marks[7].join() === "1,2,3", 7],
    33: [20, (z) => z.marks[7].join() === "1,2,3,4", 7],
    34: [22],
    35: [20, (z) => z.marks[7].join() === "1,3,4", 7],
    36: [21],
    37: [20, (z) => z.marks[7].includes(4), 7],
    38: [20, (z) => z.marks[4].includes(4)],
  };
  assert.equal(Object.keys(examples).length, 24);
  for (const [cell, [cash, check, extra]] of Object.entries(examples)) {
    const z = ready(+cell);
    assert(storage.valid(z));
    assert.equal(solo.needsRoll(z.die, z.v), !!extra);
    const a = act(z, extra);
    assert(storage.valid(a));
    assert.equal(a.lastRoland.reason, "", cell);
    assert.equal(a.lastRoland.extra, extra ?? null);
    assert.equal(a.players[1].cash, cash, cell);
    if (check) assert(check(a, a.players[1]), cell);
    assert.equal(a.phase, "roll");
    assert.equal(view(a).player, 0);
    assert.equal(a.round, 2);
    assert.throws(() => act(a));
  }
  let z = ready(11);
  z.players[1].cash = 6;
  let a = act(z);
  assert.equal(a.players[1].cash, 9);
  assert.equal(a.own.join(), z.own.join());
  assert.equal(act(ready(15), 2).players[1].cash, 23);
  assert.throws(() => act(ready(11), 5));
  assert.throws(() => act(ready(15), 9));
  z = ready(25);
  z.players[1].cash = 3;
  a = act(z);
  assert.equal(a.players[1].cash, 3);
  assert.equal(a.players[1].b.join(), z.players[1].b.join());
  assert.equal(a.pos[4], 11);
  z = ready(24);
  z.pos[8] = 12;
  assert.equal(act(z, 8).pos[4], 11);
  z = ready(31);
  z.pos[6] = 13;
  z.marks[7].push(4);
  a = act(z, 7);
  assert(a.lastRoland.reason);
  assert.equal(a.players[1].cash, 20);
  assert.equal(a.players[1].b[6], 6);
  assert.equal(a.marks[7].length, 3);
  z = ready(33);
  z.marks[7].push(2);
  assert.equal(act(z, 7).marks[7].join(), "1,2,3,4");
  z = ready(22);
  z.own.fill(-1);
  z.pos[4] = 15;
  assert(act(z).lastRoland.result.includes("No action"));
  z = ready(16);
  z.own.fill(-1);
  assert.equal(act(z, 7).players[1].cash, 23);
  z = ready(11);
  z.pos[3] = 16;
  z.finish = [3];
  assert.equal(act(z).own[6], 1);
  z = ready(15);
  z.m[5] = "R";
  z.own[2] = -1;
  a = act(z, 8);
  assert.equal(a.players[0].cash, 14);
  assert.equal(a.players[1].cash, 14);
  z.own[5] = 1;
  z.t = 0;
  assert.equal(LS.context(z).toll(), 0);
  z = ready(12);
  z.m[1] = "R";
  a = act(z);
  assert(!a.nextHorse && !a.q.length);
  z = ready(14);
  z.m.fill("T", 1);
  z.finish = [8, 4, 3];
  z.finish.forEach((j) => (z.pos[j] = 16));
  z.own[8] = 1;
  a = act(z);
  assert.equal(a.phase, "score");
  assert(storage.valid(a));
  const score = view(a).standings.find((row) => row.y === a.players[1]);
  assert.equal(score.parts.join(), "60,20,0,24,0");
  assert.equal(score.total, 104);
  assert(!score.cards.length);
  // A wild changes the player's choice only. Test the p. 14 example after saving mid-turn.
  z = race();
  z.own[4] = 1;
  z = transition(z, { type: "roll", horse: 1, distance: 3, extra: 7 });
  z = transition(z, { type: "wild", horse: 2 });
  assert.equal(z.num, 2);
  z = transition(
    z,
    view(z).choices.find((c) => c.target?.kind === "helmet").command,
  );
  assert.equal(z.phase, "roland");
  assert(storage.valid(z));
  assert(!storage.valid({ ...z, soloExtra: 9 }));
  assert(!storage.valid({ ...z, solo: undefined }));
  const loaded = storage.decode(storage.encode(z, [JSON.stringify(first)]));
  a = act(loaded.s);
  assert(a.marks[7].includes(4));
  assert.equal(a.lastRoland.horse, 1);
  assert.equal(JSON.stringify(a), JSON.stringify(act(z)));
  assert.equal(JSON.stringify(act(ready(31))), JSON.stringify(act(ready(31))));
  const nextDice = (state) => {
    const x = transition(state, { type: "roll" });
    return [x.die, x.v].join();
  };
  assert.equal(nextDice(a), nextDice(act(z, 1)));
  console.log(
    "Solo setup, 24 actions, three defaults, ties, limits, powers, scoring, saves and wilds passed",
  );
  let turns = 0;
  for (let r = 0; r < 84; r++) {
    const active = r < 56 ? pairs[r % 28] : [];
    let seed = r + 2026;
    const draw = (n) =>
      Math.floor(
        ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) *
          n,
      );
    const market = Array.from(
      { length: 8 },
      () => markets[r % 9 === 8 ? draw(8) : r % 9],
    );
    let s = race({ active, market, seed }),
      rounds = 0;
    for (let k = 0; s.phase !== "score"; k++) {
      assert(k < 1500);
      let command;
      if (s.phase === "roland") {
        assert.equal(s.round, ++rounds);
        turns++;
        command = { type: "roland" };
      } else {
        const current = view(s);
        assert.equal(current.player, 0);
        command =
          s.phase === "roll"
            ? { type: "roll" }
            : current.choices[draw(current.choices.length)].command;
      }
      s = transition(s, command);
      assert(storage.valid(s), "Invalid solo state, race " + r + " step " + k);
    }
    assert.equal(s.finish.length, 3);
    assert.equal(s.round, rounds);
    assert.equal(s.lastRoland.round, s.round);
    const y = view(s).standings.find((row) => row.y === s.players[1]);
    assert(Number.isFinite(y.total));
    assert.equal(y.parts[2], 0);
    assert(
      y.cards.every(
        (c) => ["T4", "T8"].includes(c.code) && s.own[+c.code[1]] === 0,
      ),
    );
  }
  console.log(
    "84 solo races finished with",
    turns,
    "Roland turns across every event pair and ordinary play",
  );
};
