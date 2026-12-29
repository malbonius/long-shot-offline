"use strict";
LongShot.createRace = function ({
  active = [],
  deals = [0, 0, 0, 0],
  market = N.map(() => "A"),
  count = 2,
  solo = false,
  names = N.map((k) => "Player " + k),
  mud = 5,
  luck = [1, 2, 3, 4],
  seed = 1,
} = {}) {
  if (solo) {
    count = 2;
    names = [names[0], "Roland Wright"];
  }
  if (
    ![2, 3, 4].includes(count) ||
    market.length !== 8 ||
    market.some((k) => !keys.includes(k)) ||
    names.length < count
  )
    throw Error("Invalid race setup");
  if (
    ![0, 2].includes(active.length) ||
    new Set(active).size !== active.length ||
    active.some((z) => !Number.isInteger(z) || !events[z])
  )
    throw Error("Choose two different events or switch events off.");
  if (!Number.isInteger(mud) || mud < 3 || mud > 11)
    throw Error("Choose a mud space from 3 to 11.");
  if (
    !Array.isArray(luck) ||
    luck.length < count ||
    luck.length > 4 ||
    !Array.from(luck).every((j) => N.includes(j))
  )
    throw Error("Choose a lucky number from 1 to 8 for each hand.");
  if (deals.some((d) => d !== 0 && !N.includes(d)))
    throw Error("Invalid starting card");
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
    throw Error("Choose different starting cards.");
  if (solo) Object.assign(players[1], { cash: 20, c: [], w: 0 });
  return {
    ...(solo ? { solo: true } : {}),
    events: [...active],
    used: [],
    mud,
    luck: [1, 2, 3, 4].map((j, i) => luck[i] ?? j),
    players,
    m: ["", ...market],
    pos: arr(),
    own: arr().fill(-1),
    marks: startingMarks.map((row) => [...row]),
    seed: +seed || 1,
    round: 1,
    t: 0,
    finish: [],
    phase: "roll",
    q: [],
    log: [],
  };
};
