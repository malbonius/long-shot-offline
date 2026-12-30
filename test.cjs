// Run from any directory with node test.cjs. No browser or package installation required.
const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const read = (file) => fs.readFileSync(__dirname + "/" + file, "utf8");
const files = Array.from(
  read("index.html").matchAll(/script src="([^"]+)"/g),
  (m) => m[1],
);
const cache = read("sw.js");
const styles = Array.from(
  read("index.html").matchAll(/<link rel="stylesheet" href="([^"]+)"/g),
  (m) => m[1],
);
assert(styles.includes("ui/layout.css"));
for (const file of [...files, ...styles]) {
  assert.ok(
    cache.includes('"' + file + '"'),
    file + " must be in the offline cache",
  );
  assert.ok(read(file).length);
}
for (let j = 1; j <= 8; j++)
  assert(fs.statSync(__dirname + "/deals/" + j + ".webp").size > 1000);
const sets = "AFTHBDL";
for (const k of sets)
  for (let j = 1; j <= 8; j++)
    assert(fs.statSync(__dirname + "/cards/" + k + j + ".webp").size > 1000);
const engineFiles = files.filter(
  (j) => !j.startsWith("ui/") && j !== "game.js",
);
const LS = vm.runInNewContext(engineFiles.map(read).join("\n;") + ";LongShot");
const { view, createRace, transition, context, storage } = LS;
assert(cache.includes('"' + LS.version + '"'));
const start = (opts = {}) => createRace({ deals: [1, 2, 3, 4], ...opts });
require("./tests/autosave.cjs")({ assert, start, storage });
require("./tests/track.cjs")({
  assert,
  LS,
  start,
  read,
  cache,
  vm,
  fs,
  base: __dirname,
});
const choose = (state, label) => {
  const option = view(state).choices.find((c) => c.label === label);
  assert.ok(option, "Missing choice " + label);
  return transition(state, option.command);
};
const roll = (s, horse = 1, distance = 1) =>
  transition(s, { type: "roll", horse, distance });
const json = JSON.stringify;
let s = start();
s.pos[1] = 14;
context(s).move(1, 3);
assert.equal(s.pos[1], 15);
s.pos[2] = s.pos[3] = s.pos[4] = 15;
s.marks[1] = [2, 3, 4];
s = roll(s, 1, 2);
assert.equal(s.finish.join(","), "1,2,3");
assert.equal(s.pos[4], 15);
assert.equal(s.phase, "act");
s = choose(s, "Helmet #1");
assert.equal(s.phase, "act");
s = choose(s, "Helmet #1");
assert.equal(s.phase, "score");
s = start();
s.pos[1] = 12;
assert(!context(s).can(1));
s.players[0].h.push(1);
assert(context(s).can(1));
s.pos[1] = 16;
assert(!context(s).can(1));
s.finish = [1];
s = roll(s, 1, 3);
assert.equal(s.pos[6], 1);
s = start();
s.players[0].c = [1, 2, 3, 4, 8, 12];
context(s).cell(0);
assert.equal(s.q.length, 2);
s = start();
s.own[2] = 0;
s = choose(roll(s, 2), "Gain $2");
assert.equal(s.players[0].cash, 14);
s = start();
s.pos[1] = s.pos[2] = s.pos[3] = 16;
s.finish = [1, 2, 3];
s.own[1] = 0;
let p = s.players[0];
p.b = [0, 3, 0, 2, 0, 0, 0, 0, 0];
p.h = [1];
p.j = [1];
assert.equal(context(s).score(p).total, 35 + 15 + 8 + 5 + 12);
s = start({ active: [6, 7] });
s.pos[1] = 2;
context(s).move(1, 5);
assert.equal(s.pos[1], 5);
s = roll(start({ active: [2, 4] }));
assert.equal(s.players[0].cash, 13);
assert.throws(() => roll(s));
assert.throws(() => transition(s, { type: "choose", index: 1000 }));
assert.throws(() => roll(start(), 9));
assert.throws(() => start({ deals: [1, 1] }));
s = roll(start(), 6);
const before = json(s);
let next = choose(choose(s, "Buy #6 · $6"), "Jersey #2");
assert.equal(before, json(s));
assert(view(next).canCancel);
assert.equal(view(next).choices[0].target.card, 2);
let restored = storage.decode(storage.encode(next, [before]));
assert.equal(json(transition(restored.s, { type: "cancel" })), before);
assert.equal(json(storage.decode(json({ s, h: [before] })).s), before);
assert.throws(() => storage.decode(json({ s, h: [before], format: 50 })));
assert.throws(() => storage.decode(json({ s, h: ["{}"] })));
assert.equal(
  json(
    transition(transition(s, { type: "wild", horse: 1 }), { type: "cancel" }),
  ),
  before,
);
s = start({ market: Array(8).fill("B") });
s.own[4] = 0;
s = choose(choose(roll(s, 4), "Jersey #4"), "Mark #1");
assert.equal(s.q[0][0], "B4");
assert(storage.valid(s));
assert.equal(choose(s, "Decline").t, 1);
console.log("Rules, decisions, save migration and offline asset checks passed");
require("./tests/core.cjs")({ assert, LS, start, choose, roll });
require("./tests/finish.cjs")({ assert, LS, start, choose, roll });
require("./tests/sheet.cjs")({
  assert,
  LS,
  start,
  roll,
  read,
  vm,
  cache,
  base: __dirname,
  fs,
});
require("./tests/barn.cjs")({
  assert,
  LS,
  start,
  choose,
  roll,
  read,
  vm,
  cache,
});
const markets = sets + "R";
require("./tests/market.cjs")({
  assert,
  LS,
  start,
  choose,
  roll,
  read,
  vm,
  cache,
});
require("./tests/abilities.cjs")({ assert, LS, start, choose, roll });
require("./tests/events.cjs")({
  assert,
  LS,
  start,
  choose,
  roll,
  cache,
  fs,
  base: __dirname,
});
const pairs = [];
for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) pairs.push([a, b]);
require("./tests/solo.cjs")({
  assert,
  LS,
  start,
  cache,
  fs,
  base: __dirname,
  pairs,
  markets,
});
const covered = new Set();
let rand = 991,
  nextInt = (m) =>
    Math.floor(
      ((rand = (Math.imul(1664525, rand) + 1013904223) >>> 0) / 4294967296) * m,
    );
let steps = 0;
for (let r = 0; r < 450; r++) {
  let market = Array.from(
    { length: 8 },
    () => markets[r % 9 === 8 ? nextInt(8) : r % 9],
  );
  // Cycle through all 28 pairs with all eight markets and a mixed one.
  const active = r < 300 ? pairs[r % pairs.length] : [];
  if (active.length) covered.add(active.join("-") + "/" + (r % 9));
  let state = start({
    market,
    count: 2 + ((r + Math.floor(r / 9)) % 3),
    active,
    seed: nextInt(10000000),
  });
  for (let i = 0; state.phase !== "score"; i++) {
    assert(i < 2000);
    steps++;
    let command = { type: "roll" };
    if (state.phase === "act") {
      let choices = view(state).choices;
      assert(choices.length);
      command = choices[nextInt(choices.length)].command;
    }
    state = transition(state, command);
    assert(storage.valid(state));
  }
  assert.equal(state.finish.length, 3);
  for (const z of view(state).standings) {
    assert(Number.isFinite(z.total));
    // Reconcile itemised effects independently of the displayed totals.
    const amount = (col) =>
      z.cards.filter((c) => c.column === col).reduce((a, c) => a + c.value, 0);
    const base = state.finish.reduce(
      (v, h, i) =>
        v + (state.players[state.own[h]] === z.y ? [35, 25, 15][i] : 0),
      0,
    );
    assert.equal(z.parts[0], base + amount("Purse"));
    assert.equal(z.parts[4], amount("Cards"));
  }
}
assert.equal(covered.size, 28 * 9);
console.log(
  "450 races finished with",
  steps,
  "transitions across all 28 event pairs and ordinary play",
);
