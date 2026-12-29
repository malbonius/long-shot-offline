const N = [1, 2, 3, 4, 5, 6, 7, 8],
  sets = {
    A: "Apple",
    F: "Fence",
    T: "Trophy",
    H: "Horse",
    B: "Boot",
    D: "Hot Dog",
    L: "Blank",
  },
  keys = Object.keys(sets),
  col = [
    "",
    "e74440",
    "fbd447",
    "266abd",
    "fa83a9",
    "138758",
    "56c7ff",
    "ff993b",
    "7750ad",
  ],
  grid = "8356471228637145",
  starts = [
    "07ad3274",
    "369c2254",
    "168f4284",
    "358e3353",
    "05be1264",
    "14af1383",
    "24bd2373",
    "279c4363",
  ],
  bon = [
    "$7",
    "$7",
    "$7",
    "−2 each × 2",
    "Free $3",
    "+2 each × 2",
    "−3",
    "Free $3",
    "+3",
    "Helmet",
    "Jersey",
    "Free horse",
  ],
  sum = (a) => a.reduce((x, y) => x + y, 0),
  map = (a, f) => a.map(f).join(""),
  tag = (n) =>
    '<b class=tag style="background:#' +
    col[n] +
    ";color:" +
    ([1, 3, 5, 8].includes(n) ? "white" : "#152b24") +
    '">' +
    n +
    "</b>",
  arr = () => Array(9).fill(0),
  idx = (a) => a.map((_, i) => i),
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  opts = (a, v, f = (x) => x) =>
    map(
      a,
      (x) =>
        '<option value="' +
        x +
        '" ' +
        (v == x ? "selected" : "") +
        ">" +
        f(x) +
        "</option>",
    ),
  esc = (x) =>
    String(x)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
let s,
  p,
  i,
  n,
  hist = [],
  callbacks = [],
  setup = true,
  count = 2,
  market = N.map(() => "A"),
  seed = Math.floor(Math.random() * 999999),
  deals = [0, 0, 0, 0],
  names = ["Player 1", "Player 2", "Player 3", "Player 4"],
  saved = true;
function btn(t, f, c = "", off = false) {
  return (
    '<button class="' +
    c +
    '" ' +
    (off ? "disabled" : "") +
    ' onclick="callbacks[' +
    (callbacks.push(f) - 1) +
    ']()">' +
    t +
    "</button>"
  );
}
function save() {
  try {
    localStorage.LSoffline = JSON.stringify({ s, h: hist.slice(-80) });
  } catch {
    saved = false;
  }
}
try {
  let a = JSON.parse(localStorage.LSoffline);
  s = a.s;
  hist = a.h;
  setup = !s;
} catch {}
const events = [
    "Jockey Convention",
    "Off the Menu",
    "Lucky Number",
    "New Concession",
    "Bank Grand Opening",
    "Narrow Track",
    "Muddy Track",
    "The Comeback Kid",
  ],
  rules = [
    "Take $5 per completed set or circle it for $7 at scoring.",
    "The two backwards movement bonuses are unavailable.",
    "Gain $1 whenever your number is rolled.",
    "Shared extra bonuses are available when completing a line.",
    "Use your action to collect the movement die value in cash.",
    "Landing with at least two other horses advances you one more space, even across the finish.",
    "Movement stops when passing through the mud.",
    "A last-placed horse rolled for movement advances one extra space.",
  ],
  shared = [
    "$9",
    "−2 and +2",
    "Free $2 and $1",
    "Pay $3 · helmet & jersey",
    "+1 each × 3",
    "−2 and +2",
    "Free $2 and $1",
    "Pay $2 · two jerseys",
  ];
let active = [],
  mud = 5,
  luck = [1, 2, 3, 4];
function ev(z) {
  return s.events.includes(z);
}
function eventSetup() {
  return (
    "<section><h3>Track Events</h3><div class=row>" +
    btn(
      "Off",
      () => {
        active = [];
        render();
      },
      !active.length ? "on" : "",
    ) +
    btn("Draw two", () => {
      let z = pick(idx(events));
      active = [z, pick(idx(events).filter((j) => j != z))];
      render();
    }) +
    "</div><details " +
    (active.length ? "open" : "") +
    "><summary>Choose two events</summary><div class=row>" +
    map(idx(events), (z) =>
      btn(
        events[z],
        () => {
          active = active.includes(z)
            ? active.filter((j) => j != z)
            : active.slice(-1).concat(z);
          render();
        },
        active.includes(z) ? "on" : "",
      ),
    ) +
    "</div>" +
    map(active, (z) => "<p><b>" + events[z] + "</b> · " + rules[z] + "</p>") +
    (active.includes(6)
      ? 'Mud space <select onchange="mud=+this.value">' +
        opts([3, 4, 5, 6, 7, 8, 9, 10, 11], mud) +
        "</select>"
      : "") +
    (active.includes(2)
      ? "<div class=row>" +
        map(
          idx(names.slice(0, count)),
          (z) =>
            "<label>P" +
            (z + 1) +
            ' lucky number <select onchange="luck[' +
            z +
            ']=+this.value">' +
            opts(N, luck[z]) +
            "</select></label>",
        ) +
        "</div>"
      : "") +
    "</details></section>"
  );
}
function eventInfo() {
  return s.events.length
    ? "<section>" +
        map(
          s.events,
          (z) =>
            "<details><summary>" +
            events[z] +
            (z == 6
              ? " · " + s.mud
              : z == 2
                ? " · " + s.luck.slice(0, s.players.length).join(" / ")
                : "") +
            "</summary>" +
            rules[z] +
            (z == 3
              ? "<p>" +
                map(shared, (t, j) =>
                  s.used.includes(j) ? "<s>" + t + "</s><br>" : t + "<br>",
                ) +
                "</p>"
              : "") +
            "</details>",
        ) +
        "</section>"
    : "";
}
function special(z) {
  s.used.push(z);
  switch (z) {
    case 0:
      p.cash += 9;
      break;
    case 1:
    case 5:
      q("mixed");
      break;
    case 2:
    case 6:
      q("small", 2);
      break;
    case 3:
      p.cash -= 3;
      q("helmet");
      q("jersey");
      break;
    case 4:
      q("three", 0, 0);
      break;
    case 7:
      p.cash -= 2;
      q("jersey");
      q("jersey");
      break;
  }
}
function begin() {
  if (active.length == 1)
    return alert("Choose two events or switch events off.");
  let pool = N.filter((x) => !deals.slice(0, count).includes(x)),
    used = [];
  let players = names.slice(0, count).map((name, k) => {
    let d = deals[k] || pick(pool);
    pool = pool.filter((x) => x != d);
    used.push(d);
    let a = starts[d - 1],
      b = arr();
    b[a[4]] = +a[5];
    b[a[6]] = +a[7];
    return {
      circled: [],
      cash: 12,
      name: name || "Player " + (k + 1),
      d,
      b,
      c: [...a.slice(0, 4)].map((x) => parseInt(x, 16)),
      j: [],
      h: [],
      w: 3,
      r: [],
    };
  });
  if (new Set(used).size < count)
    return alert("Choose different starting cards.");
  s = {
    events: [...active],
    used: [],
    mud,
    luck: [...luck],
    players,
    m: ["", ...market],
    pos: arr(),
    own: arr().fill(-1),
    marks: [[], [6], [5], [1], [2], [1, 4], [2, 3], [1, 3], [2, 4]],
    seed: +seed || 1,
    round: 1,
    t: 0,
    finish: [],
    phase: "roll",
    q: [],
    log: [],
  };
  hist = [];
  setup = false;
  render();
  scrollTo(0, 0);
}
function id(k) {
  return s.m[k] + k;
}
function price(k) {
  return id(k) == "T2" ? 4 : 12 - 2 * Math.ceil(k / 2);
}
function has(a) {
  return id(+a[1]) == a && s.own[a[1]] == i;
}
function owner(k) {
  return s.players[s.own[k]];
}
function live(k) {
  return k > 0 && k <= 8 && s.pos[k] < 16;
}
function can(k) {
  return live(k) && (s.pos[k] < 12 || p.h.includes(k));
}
function last(k) {
  return live(k) && s.pos[k] == Math.min(...s.pos.slice(1));
}
function lead(k) {
  return (
    live(k) && s.pos[k] == Math.max(...N.filter(live).map((x) => s.pos[x]))
  );
}
function log(t) {
  s.log.unshift("R" + s.round + " · " + t);
}
function move(k, v, race = false) {
  if (!live(k)) return;
  let old = s.pos[k];
  if (ev(6) && (old - s.mud) * (old + v - s.mud) < 0) v = s.mud - old;
  s.pos[k] = Math.max(
    0,
    Math.min(race && s.finish.length < 3 ? 16 : 15, s.pos[k] + v),
  );
  if (
    ev(5) &&
    old != s.pos[k] &&
    live(k) &&
    s.pos.filter((v, j) => j > 0 && v == s.pos[k]).length >= 3
  )
    s.pos[k] = Math.min(s.finish.length < 3 ? 16 : 15, s.pos[k] + 1);
  if (!live(k)) {
    s.finish.push(k);
    log("#" + k + " finished " + ["", "1st", "2nd", "3rd"][s.finish.length]);
  }
}
function q(...a) {
  s.q.push(a);
}
function offer(a, ...b) {
  if (has(a)) q(a, ...b);
}
function turn() {
  s.phase = "act";
  s.wild = false;
  s.num = s.die;
  s.q = [];
  s.done = false;
  context();
  if (n == 2) offer("A2");
  if (n == 7) offer("B7");
  if (n == 8) offer("B8");
}
function context() {
  i = (s.round - 1 + s.t) % s.players.length;
  p = s.players[i];
  n = s.num;
}
function roll(k, v) {
  let a = (s.seed + s.round * 0x6d2b79f5) | 0;
  function rand() {
    a = Math.imul(a ^ (a >>> 15), a | 1);
    a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
    return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
  }
  s.die = k || 1 + Math.floor(rand() * 8);
  s.v = v || [1, 2, 2, 2, 3, 3][Math.floor(rand() * 6)];
  s.summary =
    "#" +
    s.die +
    " +" +
    s.v +
    " · Secondary " +
    s.marks[s.die].map((x) => "#" + x).join(", ");
  if (ev(2))
    s.players.forEach((y, j) => {
      if (s.luck[j] == s.die) y.cash++;
    });
  let boost = ev(7) && last(s.die);
  if (boost) s.summary += " · Comeback +1";
  log(s.summary);
  move(s.die, s.v + Number(boost), true);
  s.marks[s.die].forEach((x) => move(x, 1, true));
  turn();
}
function end() {
  if (++s.t < s.players.length) turn();
  else if (s.finish.length === 3) s.phase = "score";
  else {
    s.round++;
    s.t = 0;
    s.phase = "roll";
  }
}
function gain(k, v) {
  p.b[k] += v;
}
function buy(k, free) {
  s.own[k] = i;
  if (!free) p.cash -= price(k);
  if (id(k) == "A6" || id(k) == "F2" || id(k) == "B6") q(id(k));
  if (free) offer("D6");
}
function pair(k) {
  if (p.j.includes(k) && p.h.includes(k)) {
    if (ev(0)) q("circle", k);
    for (let a of ["H2", "H3", "H8", "L8"]) offer(a, k);
  }
}
function helmet(k) {
  p.h.push(k);
  if (live(k)) offer(s.pos[k] < 12 ? "H1" : "H6", k);
  offer("A8", k);
  offer("F4", k);
  pair(k);
}
function jersey(k) {
  p.j.push(k);
  q("mark", k);
  pair(k);
}
function mark(k, x) {
  s.marks[k].push(x);
  s.marks[k].sort((a, b) => a - b);
}
function row(x) {
  return [0, 1, 2, 3].every((j) => p.c.includes(4 * x + j));
}
function cell(x) {
  p.c.push(x);
  let r = row(x >> 2),
    c = [0, 1, 2, 3].every((j) => p.c.includes((x % 4) + 4 * j));
  for (let l of [r, c])
    if (l) {
      q("bonus");
      offer("D1");
      offer("D8");
      offer("L7", +grid[x]);
    }
  if (r) {
    offer("F1");
    offer("A5");
    offer("D5");
  }
  if (c) offer("A1");
}
function bonus(x) {
  p.r.push(x);
  if (x < 3) {
    p.cash += 7;
    offer("D2");
    if ([0, 1, 2].every((j) => p.r.includes(j))) offer("D7");
  } else if (x == 4 || x == 7) q("free");
  else if (x >= 9) q(["helmet", "jersey", "buy"][x - 9]);
  else q("move", { 3: -2, 5: 2, 6: -3, 8: 3 }[x], 0);
}
function bet(k, v, cost) {
  p.cash -= cost;
  gain(k, v);
  if (p.h.includes(k)) offer("B5");
  if (last(k)) offer("F7", k);
  if (v == 3) {
    if (last(k)) offer("L5");
    if (N.some((x) => x != k && s.pos[x] == s.pos[k])) offer("L3", k);
  }
  offer("L6");
}
function choices() {
  let out = [],
    [a, k, x] = s.q[0] || [],
    title = a || "Choose an action",
    required = [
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
    ].includes(a);
  function add(t, f) {
    out.push([
      t,
      () => {
        if (a) s.q.shift();
        else s.done = true;
        log(p.name + " · " + (a ? a + " · " : "") + t);
        let rest = s.q.splice(0);
        f();
        s.q.push(...rest);
      },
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
        ),
      );
  }
  function money(v) {
    add("Gain $" + v, () => (p.cash += v));
  }
  function push(j, v) {
    if (live(j)) add("#" + j + " " + (v > 0 ? "+" : "") + v, () => move(j, v));
  }
  function free(j, v) {
    if (can(j)) add("Free $" + v + " on #" + j, () => gain(j, v));
  }
  function hats(j) {
    if (!p.h.includes(j)) add("Helmet #" + j, () => helmet(j));
  }
  function shirts(j) {
    if (!p.j.includes(j) && s.marks[j].length < 8)
      add("Jersey #" + j, () => jersey(j));
  }
  function bets(j) {
    if (!can(j)) return;
    for (let v = 1; v <= (has("L4") ? 4 : 3); v++) {
      let cost =
        has("A4") && !p.b[j] ? 0 : v == 4 && has("L2") && last(j) ? 1 : v;
      if (cost <= p.cash)
        add(
          "Bet $" + v + " on #" + j + (cost != v ? " · cost $" + cost : ""),
          () => bet(j, v, cost),
        );
    }
    if (has("L1") && p.cash)
      add("Strung Along · $1 on #" + j + " & +1", () => {
        bet(j, 1, 1);
        move(j, 1);
      });
    if (has("B3") && p.cash >= 3 && N.filter(can).length >= 3)
      add("Triple Scoop · $1 × 3", () => {
        p.cash -= 3;
        gain(j, 1);
        q("split", j, 0);
      });
  }
  switch (a) {
    case undefined:
      if (s.done) return ["Turn complete", [["Next", end]]];
      if (live(n) && !owner(n) && price(n) <= p.cash)
        add("Buy #" + n + " · $" + price(n), () => buy(n, false));
      if (ev(4)) add("Bank · $" + s.v, () => (p.cash += s.v));
      bets(n);
      hats(n);
      shirts(n);
      cells((j) => j == n);
      if (has("A3")) cells((j) => Math.abs(j - n) == 1);
      if (has("B1") && n > 1) bets(n - 1);
      if (has("B2"))
        p.c
          .filter((z) => grid[z] == n)
          .forEach((z) =>
            add("Erase " + "ABCD"[z >> 2] + ((z % 4) + 1), () =>
              p.c.splice(p.c.indexOf(z), 1),
            ),
          );
      if (has("F3")) each(can, (j) => free(j, 1));
      if (has("F6")) each((j) => j != n && p.b[j], shirts);
      if (has("H4")) add("Into Thin Air · erase on #" + n, () => q("erase", n));
      if (!s.wild && p.w < 3 && !out.length)
        add("Recover one wild", () => p.w++);
      if (!out.length && (!p.w || s.wild)) add("Pass", () => {});
      else if (!out.length) {
        title = "Use a wild to act";
        each(
          (j) => j != n,
          (j) =>
            add("Wild #" + j, () => {
              p.w--;
              s.num = j;
              s.wild = true;
              s.done = false;
            }),
        );
      }
      break;
    case "split":
      each(
        (j) => can(j) && j != k && j != x,
        (j) =>
          add("$1 on #" + j, () => {
            gain(j, 1);
            if (!x) q("split", k, j);
          }),
      );
      break;
    case "erase":
      s.marks[k].forEach((j) =>
        add("Erase #" + j, () => s.marks[k].splice(s.marks[k].indexOf(j), 1)),
      );
      break;
    case "mark":
    case "B4":
      title = "Secondary movement on #" + k;
      each(
        (j) => !s.marks[k].includes(j),
        (j) =>
          add("Mark #" + j, () => {
            mark(k, j);
            if (a == "mark") {
              offer("B4", k);
              if (owner(k) && owner(k) != p) offer("H7", k);
            }
          }),
      );
      break;
    case "H7":
      add("Steal up to $2", () => {
        let v = Math.min(2, owner(k).cash);
        owner(k).cash -= v;
        p.cash += v;
      });
      break;
    case "circle":
      title = "Jockey set #" + k;
      money(5);
      add("Circle for $7", () => p.circled.push(k));
      break;
    case "mixed":
      title = "Choose two horses";
      each(
        (j) => live(j) && j != k,
        (j) =>
          add("#" + j + (k ? " +2" : " −2"), () => {
            move(j, k ? 2 : -2);
            if (!k) q("mixed", j);
          }),
      );
      break;
    case "small":
      title = "Free $" + k + " bet";
      each(
        (j) => can(j) && j != x,
        (j) =>
          add("#" + j, () => {
            gain(j, k);
            if (k == 2) q("small", 1, j);
          }),
      );
      break;
    case "three":
      title = "Advance three horses";
      each(
        (j) => live(j) && j != k && j != x,
        (j) =>
          add("#" + j + " +1", () => {
            move(j, 1);
            if (!x) q("three", j, k);
          }),
      );
      break;
    case "bonus":
      if (ev(3))
        shared.forEach((t, z) => {
          if (!s.used.includes(z) && p.cash >= (z == 3 ? 3 : z == 7 ? 2 : 0))
            add("Shared · " + t, () => special(z));
        });
      title = "Choose a concession bonus";
      bon.forEach((t, z) => {
        if (!p.r.includes(z) && !(ev(1) && [3, 6].includes(z)))
          add(t + " · " + (z + 1), () => bonus(z));
      });
      break;
    case "H2":
      p.r.forEach((z) =>
        add("Restore " + bon[z], () => p.r.splice(p.r.indexOf(z), 1)),
      );
      break;
    case "move":
      each(
        (j) => live(j) && j != x,
        (j) => {
          for (let v of [
            k,
            ...(has("F8") || (k < 0 && has("D3")) ? [k + Math.sign(k)] : []),
          ])
            add("#" + j + " " + (v > 0 ? "+" : "") + v, () => {
              move(j, v);
              if (!x && Math.abs(k) == 2) s.q.unshift(["move", k, j]);
            });
        },
      );
      break;
    case "free":
      each(can, (j) => {
        free(j, 3);
        if (has("D4")) free(j, 5);
      });
      break;
    case "buy":
      each(
        (j) => live(j) && !owner(j),
        (j) => add("Take #" + j, () => buy(j, true)),
      );
      break;
    case "helmet":
      N.forEach(hats);
      break;
    case "jersey":
      N.forEach(shirts);
      break;
    case "A6":
      N.forEach(hats);
      N.forEach(shirts);
      cells(() => true);
      break;
    case "A1":
      cells(() => true);
      break;
    case "A5":
      each(live, (j) => push(j, -1));
      break;
    case "A2":
    case "H6":
    case "F1":
    case "D2":
      money(2);
      break;
    case "A8":
    case "H1":
      push(k, 1);
      break;
    case "H3":
      push(k, 2);
      break;
    case "H8":
      free(k, 2);
      break;
    case "F2":
      for (let z of [1, 0])
        add(z ? "Odd · $1 each" : "Even · $1 each", () =>
          each(
            (j) => can(j) && j % 2 == z,
            (j) => gain(j, 1),
          ),
        );
      break;
    case "F4":
      free(k, 1);
      free(k, 2);
      break;
    case "F7":
      push(k, 3);
      break;
    case "B6":
      each(
        (j) => live(j) && j != 6,
        (j) =>
          add("#6 and #" + j + " +2", () => {
            move(6, 2);
            move(j, 2);
          }),
      );
      break;
    case "B7":
      each(
        (j) => live(j) && !lead(j),
        (j) => push(j, 2),
      );
      break;
    case "B8":
      add("Others lose $2", () =>
        s.players
          .filter((y) => y != p)
          .forEach((y) => (y.cash = Math.max(0, y.cash - 2))),
      );
      break;
    case "B5":
    case "D1":
      money(1);
      break;
    case "D5":
      if (p.w < 3) add("Recover a wild", () => p.w++);
      break;
    case "D6":
      money(6);
      break;
    case "D7":
      money(7);
      break;
    case "D8":
      each(
        (j) => p.b[j] > 0,
        (j) =>
          add("Cash in #" + j + " · $" + p.b[j], () => {
            p.cash += p.b[j];
            p.b[j] = 0;
          }),
      );
      break;
    case "L3":
      add("Advance all sharing #" + k, () =>
        N.filter((j) => s.pos[j] == s.pos[k]).forEach((j) => move(j, 1)),
      );
      break;
    case "L5":
      add("Leaders −1", () => N.filter(lead).forEach((j) => move(j, -1)));
      break;
    case "L6":
      if (can(8))
        for (let v = 1; v <= Math.min(p.cash, 3); v++)
          add("Bet $" + v + " on #8", () => {
            p.cash -= v;
            gain(8, v);
            s.players
              .filter((y) => y != p)
              .forEach((y) => (y.b[8] = Math.max(0, y.b[8] - 1)));
          });
      break;
    case "L7":
      [1, 2, 3].forEach((v) => free(k, v));
      break;
    case "L8":
      if (can(k))
        for (let v = 1; v <= Math.min(p.cash, 3); v++)
          add("Bet $" + v + " on #" + k, () => {
            p.cash -= v;
            gain(k, v);
          });
      break;
  }
  if (a && (!required || !out.length))
    add(out.length ? "Decline" : "Continue", () => {});
  return [title, out];
}
function score(y) {
  let owns = (j) => owner(j) == y,
    hasCard = (a) => owns(+a[1]) && id(+a[1]) == a,
    own = N.filter(owns),
    sets = y.j.filter((j) => y.h.includes(j)).length,
    rank = s.finish.findIndex(owns),
    purse = sum(
      s.finish.map((j, z) =>
        owns(j)
          ? [35, 25, 15][z] +
            (s.finish.includes(8) && owner(8) && id(8) == "T8" ? 10 : 0)
          : 0,
      ),
    ),
    bets = sum(
      N.map(
        (j) =>
          y.b[j] *
          (live(j)
            ? +(s.pos[j] >= 12)
            : [0, 5, 5, 6, 6, 7, 7, 9, 9][j] - s.finish.indexOf(j)),
      ),
    ),
    extra = 0;
  function award(a, v) {
    if (hasCard(a)) extra += v;
  }
  award("A7", N.filter((j) => y.b[j]).length * 2);
  award("F5", sum(N.map((j) => (live(j) && s.pos[j] >= 12 ? y.b[j] : 0))));
  award("H5", sets ? 0 : 10);
  award("L4", -4 * N.filter((j) => live(j) && y.b[j]).length);
  award("T1", own.length >= 3 ? 10 : 0);
  award("T2", live(2) ? -10 : 0);
  award("T3", owns(s.finish[2]) ? 10 : 0);
  if (id(4) == "T4" && owner(4))
    extra += 4 * own.filter((j) => s.marks[4].includes(j)).length;
  award("T5", s.marks[5].length);
  award("T6", 2 * own.filter((j) => y.j.includes(j) || y.h.includes(j)).length);
  award(
    "T7",
    3 *
      [0, 1, 2, 3].filter((r) =>
        [0, 1, 2, 3].every((z) => y.c.includes(4 * r + z)),
      ).length,
  );
  let parts = [
    purse,
    bets,
    ev(0) ? y.circled.length * 7 : sets * 5,
    y.cash,
    extra,
  ];
  return { y, parts, total: sum(parts), rank: rank < 0 ? 4 : rank };
}
function step(f) {
  hist.push(JSON.stringify(s));
  if (hist.length > 250) hist.shift();
  f();
  if (s.phase == "act" && s.done && !s.q.length) end();
  render();
}
function picture(j) {
  return (
    '<img alt="Horse ' +
    j +
    '" src="' +
    art[(setup ? market[j - 1] : s.m[j]) + j] +
    '">'
  );
}
function show(html) {
  modal.innerHTML =
    '<form method=dialog><button style="float:right;margin-bottom:8px">Close</button></form>' +
    html;
  modal.showModal();
}
function inspect(j) {
  show(
    "<h2>Horse " +
      j +
      "</h2>" +
      picture(j) +
      (setup
        ? ""
        : "<p>Current secondary movement · " +
          s.marks[j].map(tag).join(" ") +
          "</p>Owner · " +
          esc(owner(j)?.name || "Available") +
          " · Cost $" +
          price(j)),
  );
}
function cards() {
  return (
    "<div class=cards>" +
    map(
      N,
      (j) =>
        "<div>" +
        btn(picture(j), () => inspect(j)) +
        (setup
          ? '<select aria-label="Set ' +
            j +
            '" onchange="market[' +
            (j - 1) +
            ']=this.value;render()">' +
            opts(keys, market[j - 1], (z) => sets[z]) +
            "</select>"
          : "<small>" +
            esc(owner(j)?.name || "$" + price(j)) +
            " · Moves " +
            s.marks[j].join(", ") +
            "</small>") +
        "</div>",
    ) +
    "</div>"
  );
}
function sheet(y) {
  return (
    "<h3>" +
    esc(y.name) +
    " · $" +
    y.cash +
    "</h3><small>Starting card " +
    y.d +
    (ev(0) ? " · Circled " + (y.circled.join(", ") || "none") : "") +
    " · " +
    y.w +
    " wilds left · Owns " +
    (N.filter((j) => owner(j) == y).join(", ") || "none") +
    "</small><table><tr><th>Horse<th>Bet<th>Helmet<th>Jersey<th>Odds</tr>" +
    map(
      N,
      (j) =>
        "<tr><td>" +
        tag(j) +
        "<td>$" +
        y.b[j] +
        "<td>" +
        (y.h.includes(j) ? "✓" : "–") +
        "<td>" +
        (y.j.includes(j) ? "✓" : "–") +
        "<td>" +
        [
          0,
          "5/4/3",
          "5/4/3",
          "6/5/4",
          "6/5/4",
          "7/6/5",
          "7/6/5",
          "9/8/7",
          "9/8/7",
        ][j] +
        "</tr>",
    ) +
    "</table><h3>Concessions</h3><div class=four>" +
    map(
      [...grid],
      (v, z) =>
        '<div style="text-align:center;background:' +
        (y.c.includes(z) ? "#bcd5c6" : "#f2ebdd") +
        ';padding:4px">' +
        (y.c.includes(z) ? "× " : "") +
        tag(+v) +
        "</div>",
    ) +
    "</div><hr><div class=grid>" +
    map(
      bon,
      (v, z) =>
        "<small>" +
        (y.r.includes(z) || (ev(1) && [3, 6].includes(z))
          ? "<s>" + v + "</s>"
          : v) +
        "</small>",
    ) +
    "</div>"
  );
}
function race() {
  return (
    '<section class=dark><div class=row style="justify-content:space-between"><strong>Golden Fields</strong><small>Red from 12 · Finish 16</small></div>' +
    map(
      N,
      (j) =>
        "<div class=lane>" +
        btn("#" + j, () => inspect(j)) +
        '<div class=rail><b class=tag style="left:' +
        (Math.min(15, s.pos[j]) + 0.5) * 6.25 +
        "%;background:#" +
        col[j] +
        ";color:" +
        ([1, 3, 5, 8].includes(j) ? "white" : "#152b24") +
        '">' +
        j +
        '</b></div><small style="text-align:right">' +
        (live(j) ? s.pos[j] : ["1st", "2nd", "3rd"][s.finish.indexOf(j)]) +
        "</small></div>",
    ) +
    "<small>" +
    esc(s.summary || "Tap a horse number to inspect its card.") +
    "</small></section>"
  );
}
function practice() {
  show(
    "<h2>Practice setup</h2><p>Assign horses for free and set their starting spaces. Use this to test abilities before the first roll. Purchase triggers are skipped.</p><table><tr><th>Horse<th>Owner<th>Space</tr>" +
      map(
        N,
        (j) =>
          "<tr><td>" +
          tag(j) +
          "<td><select id=o" +
          j +
          ">" +
          opts([-1, ...idx(s.players)], s.own[j], (v) =>
            v < 0 ? "Market" : esc(s.players[v].name),
          ) +
          "</select><td><select id=x" +
          j +
          ">" +
          opts(idx(Array.from({ length: 16 })), s.pos[j]) +
          "</select></tr>",
      ) +
      "</table><p>" +
      btn(
        "Apply practice setup",
        () => {
          modal.close();
          step(() => {
            N.forEach((j) => {
              s.own[j] = +document.getElementById("o" + j).value;
              s.pos[j] = +document.getElementById("x" + j).value;
            });
            s.practice = { own: [...s.own], pos: [...s.pos] };
            log("Practice setup applied");
          });
        },
        "gold",
      ) +
      "</p>",
  );
}
function controls() {
  let t =
    "<section><div class=label>Round " +
    s.round +
    (s.finish.length == 3 ? " · Final round" : "") +
    " · " +
    (s.phase == "roll"
      ? "First player"
      : "Action " + (s.t + 1) + " of " + s.players.length) +
    "</div><h2>" +
    esc(p.name) +
    " · $" +
    p.cash +
    "</h2>";
  if (s.phase == "roll")
    return (
      t +
      btn("Roll dice", () => step(() => roll()), "gold") +
      (s.round === 1 ? " " + btn("Practice setup", practice) : "") +
      "<details><summary>Set dice manually</summary><div class=row>Horse <select id=horse>" +
      opts(N, 1) +
      "</select> Move <select id=dist>" +
      opts([1, 2, 3], 2) +
      "</select>" +
      btn("Apply", () => step(() => roll(+horse.value, +dist.value))) +
      "</div></details></section>"
    );
  let [title, list] = choices(),
    a = s.q[0]?.[0];
  t +=
    "<div class=row>Rolled " +
    tag(s.die) +
    " × " +
    s.v +
    (s.wild ? " · Wild " + tag(n) : "") +
    "</div>";
  if (!a)
    t +=
      "<p><small>On #" +
      n +
      " · Bet $" +
      p.b[n] +
      " · Helmet " +
      (p.h.includes(n) ? "yes" : "no") +
      " · Jersey " +
      (p.j.includes(n) ? "yes" : "no") +
      " · " +
      (owner(n) ? esc(owner(n).name) : live(n) ? "$" + price(n) : "Finished") +
      "</small></p>";
  if (!a && !s.wild && p.w)
    t +=
      "<details><summary>Use a wild · " +
      p.w +
      " left</summary><div class=row>" +
      map(
        N.filter((j) => j != n),
        (j) =>
          btn(tag(j), () =>
            step(() => {
              p.w--;
              s.num = j;
              s.wild = true;
              log(p.name + " · wild #" + j);
            }),
          ),
      ) +
      "</div></details>";
  if (a && art[a])
    t +=
      '<img style="display:block;width:min(100%,300px);margin:10px auto" src="' +
      art[a] +
      '">';
  return (
    t +
    "<h3>" +
    (art[title] ? "Optional ability" : title) +
    '</h3><div class="row opts">' +
    map(list, ([v, f]) => btn(v, () => step(f), v == "Decline" ? "" : "on")) +
    "</div></section>"
  );
}
function results() {
  let rows = s.players
      .map(score)
      .sort((a, b) => b.total - a.total || a.rank - b.rank),
    top = rows[0];
  return (
    "<section><div class=label>Final standings</div><h2>" +
    map(
      rows.filter((z) => z.total == top.total && z.rank == top.rank),
      (z) => esc(z.y.name) + " ",
    ) +
    "· $" +
    top.total +
    "</h2><table><tr><th>Player<th>Purse<th>Bets<th>Sets<th>Cash<th>Cards<th>Total</tr>" +
    map(
      rows,
      (z) =>
        "<tr><td>" +
        esc(z.y.name) +
        map(z.parts, (v) => "<td>" + v) +
        "<td><b>" +
        z.total +
        "</b></tr>",
    ) +
    "</table><p>Finish · " +
    s.finish.map(tag).join(" ") +
    "</p>" +
    btn(
      "Replay same deal & seed",
      () => {
        let a = s.practice;
        sync();
        begin();
        if (a) {
          s.practice = a;
          s.own = [...a.own];
          s.pos = [...a.pos];
          render();
        }
      },
      "gold",
    ) +
    "</section>"
  );
}
function sync() {
  active = [...s.events];
  mud = s.mud;
  luck = [...s.luck];
  market = s.m.slice(1);
  names = [0, 1, 2, 3].map((j) => s.players[j]?.name || "Player " + (j + 1));
  count = s.players.length;
  deals = s.players.map((y) => y.d).concat([0, 0]);
  seed = s.seed;
}
function download() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ s, h: hist.slice(-80) })], {
      type: "application/json",
    }),
  );
  a.download = "LongShot-R" + s.round + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function loadGame() {
  let el = document.createElement("input");
  el.type = "file";
  el.accept = ".json";
  el.onchange = async () => {
    let prev = [s, hist, setup];
    try {
      let data = JSON.parse(await el.files[0].text());
      s = data.s;
      hist = data.h;
      setup = false;
      if (
        !valid(s) ||
        !Array.isArray(hist) ||
        !hist.every((x) => valid(JSON.parse(x)))
      )
        throw Error();
      render();
    } catch {
      [s, hist, setup] = prev;
      render();
      alert("Invalid save");
    }
  };
  el.click();
}
function render() {
  callbacks = [];
  nav.innerHTML =
    (setup
      ? s
        ? btn("Resume", () => {
            setup = false;
            render();
          })
        : ""
      : btn(
          "Undo",
          () => {
            s = JSON.parse(hist.pop());
            render();
          },
          "",
          !hist.length,
        ) +
        btn("Export", download) +
        btn("New race", () => {
          setup = true;
          seed = Math.floor(Math.random() * 999999);
          deals = [0, 0, 0, 0];
          render();
        })) + btn("Load", loadGame);
  if (setup) {
    root.innerHTML =
      "<section class=dark><div class=label>Golden Fields · Offline</div><h2>Set up a race</h2><div class=row>" +
      map([2, 3, 4], (j) =>
        btn(
          j + " hands",
          () => {
            count = j;
            render();
          },
          j == count ? "gold" : "",
        ),
      ) +
      "</div><p>You control every hand. Player 1 rolls first.</p>" +
      map(
        idx(names.slice(0, count)),
        (j) =>
          '<p class=row><input maxlength=16 aria-label="Player ' +
          (j + 1) +
          '" value="' +
          esc(names[j]) +
          '" oninput="names[' +
          j +
          ']=this.value"><select aria-label="Deal ' +
          (j + 1) +
          '" onchange="deals[' +
          j +
          ']=+this.value">' +
          opts([0, ...N], deals[j], (v) =>
            v
              ? "Card " +
                v +
                " · #" +
                starts[v - 1][4] +
                " & #" +
                starts[v - 1][6]
              : "Random deal",
          ) +
          "</select></p>",
      ) +
      '<p class=row><label>Dice seed <input type=number min=1 value="' +
      seed +
      '" onchange="seed=+this.value"></label>' +
      btn("Start race", begin, "gold") +
      "</p><small>Reuse the seed for the same rolls. Choose specific cards to repeat the deal.</small></section>" +
      eventSetup() +
      "<section><h2>Horse market</h2><p class=row>" +
      map(keys, (a) =>
        btn(
          sets[a],
          () => {
            market.fill(a);
            render();
          },
          market.every((v) => v == a) ? "on" : "",
        ),
      ) +
      btn("Shuffle", () => {
        market = N.map(() => pick(keys));
        render();
      }) +
      "</p>" +
      cards() +
      "</section>";
    return;
  }
  context();
  root.innerHTML =
    (s.phase == "score" ? results() : "") +
    "<div class=split><div>" +
    race() +
    eventInfo() +
    "</div><div>" +
    (s.phase == "score" ? "" : controls()) +
    "<section><div class=row>" +
    map(s.players, (y) =>
      btn(
        esc(y.name) + " · $" + y.cash,
        () => show(sheet(y)),
        p == y ? "on" : "",
      ),
    ) +
    "</div><small>Tap a player for their full sheet.</small></section></div></div><section><h3>Horse market</h3>" +
    cards() +
    "</section><section>" +
    map(
      s.players,
      (y) =>
        "<details><summary>" +
        esc(y.name) +
        " · $" +
        y.cash +
        " · " +
        y.w +
        " wilds</summary>" +
        sheet(y) +
        "</details>",
    ) +
    "<details><summary>Race log · seed " +
    s.seed +
    "</summary><div class=log>" +
    map(s.log, (l) => esc(l) + "<br>") +
    "</div></details></section>";
  save();
  if (!saved) nav.innerHTML += "<small>Use Export to save</small>";
}
render();

function valid(z) {
  if (
    !z ||
    !Array.isArray(z.players) ||
    z.players.length < 2 ||
    z.players.length > 4
  )
    return false;
  function clean(a) {
    if (typeof a == "string") return /^[a-zA-Z0-9 ]{0,30}$/.test(a);
    if (a && typeof a == "object") return Object.values(a).every(clean);
    return a == null || typeof a == "boolean" || Number.isSafeInteger(a);
  }
  return (
    z.players.every(
      (y) => typeof y.name == "string" && clean({ ...y, name: "" }),
    ) &&
    clean({ ...z, players: [], log: [], summary: "" }) &&
    N.every((j) => keys.includes(z.m[j])) &&
    Array.isArray(z.log) &&
    z.log.every((x) => typeof x == "string")
  );
}
