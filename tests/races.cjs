// Run with node tests/races.cjs. Independent, repeatable release checks.
// Reproduce a failed race by passing its printed number as the only argument.
const assert = require("node:assert/strict");
const fs = require("node:fs"),
  path = require("node:path"),
  vm = require("node:vm");
const {
  Worker,
  isMainThread,
  parentPort,
  workerData,
} = require("node:worker_threads");
const total = 3000;
if (isMainThread && process.argv.length === 2) {
  const n = Math.min(4, require("node:os").availableParallelism?.() || 2);
  let remaining = n,
    multi = 0,
    solo = 0,
    steps = 0,
    late = 0,
    opponents = 0;
  for (let i = 0; i < n; i++) {
    const worker = new Worker(__filename, { workerData: { i, n } });
    worker.on("message", (r) => {
      multi += r.multi;
      solo += r.solo;
      steps += r.steps;
      late += r.late;
      opponents += r.opponents;
      if (!--remaining) {
        assert.equal(multi, 2000);
        assert.equal(solo, 1000);
        console.log(
          multi,
          "multi-hand races and",
          solo,
          "solo races passed;",
          steps,
          "commands,",
          late,
          "commands after third place,",
          opponents,
          "Roland turns",
        );
      }
    });
  }
} else {
  const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
  const scripts = Array.from(
    read("index.html").matchAll(/script src="([^"]+)"/g),
    (m) => m[1],
  ).filter((x) => !x.startsWith("ui/") && x !== "game.js");
  const LS = vm.runInThisContext(
    "(()=>{" + scripts.map(read).join("\n;") + ";return LongShot})()",
  );
  const markets = "AFLBDHTR",
    pairs = [];
  for (let a = 0; a < 8; a++)
    for (let b = a + 1; b < 8; b++) pairs.push([a, b]);
  const stats = { multi: 0, solo: 0, steps: 0, late: 0, opponents: 0 };
  function checkRace(r) {
    const solo = r >= 2000,
      idx = solo ? r - 2000 : r;
    stats[solo ? "solo" : "multi"]++;
    let seed = Math.imul(r + 12345, 0x9e3779b1) >>> 0;
    const rand = (m) =>
      Math.floor(
        ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) *
          m,
      );
    // 28 event pairs and no events, each with all eight full sets and mixed cards.
    const active = pairs[idx % 29] || [],
      set = Math.floor(idx / 29) % 10;
    const market = Array.from(
      { length: 8 },
      () => markets[set < 8 ? set : rand(8)],
    );
    const count = solo ? 2 : 2 + (idx % 3);
    const deck = [1, 2, 3, 4, 5, 6, 7, 8],
      deals = Array.from(
        { length: count },
        () => deck.splice(rand(deck.length), 1)[0],
      );
    let s = LS.createRace({
      count,
      solo,
      active,
      market,
      deals,
      mud: 3 + rand(9),
      luck: deals,
      seed: rand(9999999) + 1,
    });
    let rolls = 0,
      turns = 0,
      roland = 0,
      final = null;
    for (let k = 0; s.phase !== "score"; k++) {
      assert(k < 1800);
      stats.steps++;
      if (final) stats.late++;
      let c;
      if (s.phase === "roll") {
        assert(!final && s.finish.length < 3);
        assert.equal(s.round, ++rolls);
        c = { type: "roll" };
      } else if (s.phase === "roland") {
        assert(solo);
        assert.equal(++roland, rolls);
        stats.opponents++;
        c = { type: "roland" };
      } else {
        const v = LS.view(s);
        assert.equal(v.player, solo ? 0 : (rolls - 1 + s.t) % count);
        assert(v.choices.length);
        c =
          v.wilds.length && rand(12) === 0
            ? { type: "wild", horse: v.wilds[rand(v.wilds.length)] }
            : v.choices[rand(v.choices.length)].command;
      }
      const before = s;
      s = LS.transition(s, c);
      if (before.phase === "act" && (s.phase !== "act" || before.t !== s.t))
        turns++;
      assert(LS.storage.valid(s));
      assert(s.finish.length >= before.finish.length);
      if (s.finish.length === 3) {
        const key = [s.round, s.die, s.v, ...s.finish].join();
        if (!final) final = key;
        assert.equal(key, final);
        assert(!s.nextHorse && s.phase !== "roll");
      }
    }
    assert(final);
    assert.equal(s.round, rolls);
    assert.equal(roland, solo ? rolls : 0);
    assert.equal(turns, rolls * (solo ? 1 : count));
    const saved = LS.storage.decode(LS.storage.encode(s, [])).s;
    assert.equal(JSON.stringify(saved), JSON.stringify(s));
    assert.throws(() => LS.transition(s, { type: "roll" }));
    const rows = LS.view(s).standings;
    assert.equal(rows.length, count);
    for (const [i, row] of rows.entries()) {
      const y = row.y,
        seat = s.players.indexOf(y);
      if (i)
        assert(
          rows[i - 1].total > row.total ||
            (rows[i - 1].total === row.total && rows[i - 1].rank <= row.rank),
        );
      const own = (j) => s.own[j] === seat;
      const boost =
        s.m[8] === "T" &&
        s.own[8] >= 0 &&
        (!solo || s.own[8] === 0) &&
        s.finish.includes(8);
      const purse = s.finish.reduce(
        (a, j, k) => a + (own(j) ? [35, 25, 15][k] + (boost ? 10 : 0) : 0),
        0,
      );
      let payout = 0;
      for (let j = 1; j <= 8; j++) {
        const place = s.finish.indexOf(j);
        const rate =
          place < 0
            ? Number(s.pos[j] >= 12)
            : [0, 5, 5, 6, 6, 7, 7, 9, 9][j] - place;
        payout += y.b[j] * rate;
      }
      const sets = active.includes(0)
        ? y.circled.length * 7
        : y.h.filter((j) => y.j.includes(j)).length * 5;
      const cards = row.cards.reduce(
        (v, c) => v + (c.column === "Cards" ? c.value : 0),
        0,
      );
      assert.deepEqual(row.parts, [purse, payout, sets, y.cash, cards]);
      assert.equal(row.total, purse + payout + sets + y.cash + cards);
    }
  }
  const { i, n } = workerData || { i: Number(process.argv[2]), n: total };
  assert(Number.isInteger(i) && i >= 0 && i < total);
  for (let r = i; r < total; r += n)
    try {
      checkRace(r);
    } catch (e) {
      console.error("Failed race", r);
      throw e;
    }
  if (parentPort) parentPort.postMessage(stats);
  else console.log(stats);
}
