"use strict";

LongShot.storage = (() => {
  const integer = (n, min, max = Number.MAX_SAFE_INTEGER) =>
    Number.isSafeInteger(n) && n >= min && n <= max;
  const list = (v, min, max, len) =>
    Array.isArray(v) &&
    (len === undefined || v.length === len) &&
    v.every((j) => integer(j, min, max));
  const unique = (v, min, max) =>
    list(v, min, max) && new Set(v).size === v.length;
  const effectNames = new Set([
    "B4",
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
    ...Object.keys(LongShot.abilities),
  ]);
  function valid(z) {
    if (!z || !Array.isArray(z.players) || !integer(z.players.length, 2, 4))
      return false;
    let size = z.players.length;
    if (
      z.nextHorse !== undefined &&
      (z.nextHorse !== 1 ||
        z.m?.[1] !== "R" ||
        z.own?.[1] < 0 ||
        z.phase === "score")
    )
      return false;
    if (
      z.fixedHorse !== undefined &&
      (typeof z.fixedHorse !== "boolean" ||
        (z.fixedHorse && (z.die !== 1 || z.m?.[1] !== "R")))
    )
      return false;
    if (
      !z.players.every(
        (y) =>
          y &&
          typeof y.name === "string" &&
          integer(y.d, 1, 8) &&
          integer(y.w, 0, 3) &&
          integer(y.cash, 0) &&
          list(y.b, 0, Number.MAX_SAFE_INTEGER, 9) &&
          unique(y.c, 0, 15) &&
          unique(y.j, 1, 8) &&
          unique(y.h, 1, 8) &&
          unique(y.r, 0, 11) &&
          unique(y.circled, 1, 8),
      )
    )
      return false;
    if (
      !Array.isArray(z.m) ||
      z.m.length !== 9 ||
      !N.every((j) => keys.includes(z.m[j])) ||
      !list(z.pos, 0, 16, 9) ||
      !list(z.own, -1, size - 1, 9) ||
      !Array.isArray(z.marks) ||
      !N.every((j) => unique(z.marks[j], 1, 8))
    )
      return false;
    if (
      !unique(z.finish, 1, 8) ||
      z.finish.length > 3 ||
      !N.every((j) => (z.pos[j] === 16) === z.finish.includes(j))
    )
      return false;
    if (
      (z.phase === "roll" && (z.finish.length === 3 || z.t !== 0)) ||
      (z.phase === "score" &&
        (z.finish.length !== 3 || z.t !== size || z.pending)) ||
      !integer(z.round, 1) ||
      !Number.isFinite(z.seed) ||
      !["roll", "act", "score", "roland"].includes(z.phase) ||
      !integer(z.t, 0, size - 1 + (z.phase === "score" ? 1 : 0))
    )
      return false;
    if (
      z.phase === "act" &&
      (!N.includes(z.die) || !N.includes(z.num) || !integer(z.v, 1, 3))
    )
      return false;
    if (
      !unique(z.events, 0, 7) ||
      ![0, 2].includes(z.events.length) ||
      !unique(z.used, 0, 7) ||
      !list(z.luck, 1, 8, 4) ||
      !integer(z.mud, 3, 11)
    )
      return false;
    if (
      !Array.isArray(z.q) ||
      (z.phase !== "act" && z.q.length !== 0) ||
      !z.q.every(
        (a) =>
          Array.isArray(a) &&
          effectNames.has(a[0]) &&
          list(a.slice(1), ["move", "mixed"].includes(a[0]) ? -4 : -3, 8),
      )
    )
      return false;
    if (!Array.isArray(z.log) || !z.log.every((x) => typeof x === "string"))
      return false;
    if (
      z.practice &&
      (!list(z.practice.own, -1, size - 1, 9) ||
        !list(z.practice.pos, 0, 15, 9))
    )
      return false;
    if (!LongShot.solo.valid(z)) return false;
    if (z.pending) {
      const { before, logLength } = z.pending;
      if (
        !before ||
        before.pending ||
        before.solo !== z.solo ||
        before.phase !== "act" ||
        before.round !== z.round ||
        before.t !== z.t ||
        !integer(logLength, 0, z.log.length) ||
        !valid({ ...before, log: [] })
      )
        return false;
    }
    return true;
  }
  function encode(s, h) {
    return JSON.stringify({
      format: 3,
      version: LongShot.version,
      s,
      h: h.slice(-80),
    });
  }
  function decode(raw) {
    const data = JSON.parse(raw);
    // The unversioned 0.1.0 envelope already used the same state and string snapshots.
    if (
      ![undefined, 1, 2, 3].includes(data.format) ||
      !valid(data.s) ||
      !Array.isArray(data.h) ||
      !data.h.every(
        (item) => typeof item === "string" && valid(JSON.parse(item)),
      )
    )
      throw Error("Unsupported or invalid race save");
    LongShot.view(data.s);
    return { s: data.s, h: data.h.slice(-80) };
  }
  function autosave(store, state, history) {
    // A failed setItem leaves the old save intact. Retry with only the newest
    // snapshots, without changing the race, live history or exported JSON.
    let recent = history.slice(-80);
    while (true) {
      try {
        store.setItem("LSoffline", encode(state, recent));
        return recent.length < Math.min(80, history.length);
      } catch (error) {
        if (
          !recent.length ||
          !["QuotaExceededError", "NS_ERROR_DOM_QUOTA_REACHED"].includes(
            error.name,
          )
        )
          throw error;
        recent = recent.slice(Math.ceil(recent.length / 2));
      }
    }
  }
  return { valid, encode, decode, autosave };
})();
