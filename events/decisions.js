"use strict";
LongShot.eventChoice = function ({
  p,
  q,
  move,
  moveGroup,
  distances,
  s,
  live,
  can,
  gain,
  money,
  add,
  each,
  a,
  k,
  x,
}) {
  let title;
  const [, , , first = 1, second = 1] = s.q[0];
  const legacy = a === "three" && k && s.q[0].length === 3;
  switch (a) {
    case "circle":
      title = "Jockey Convention · set #" + k;
      money(5);
      add("Circle for $7", () => p.circled.push(k));
      break;
    case "mixed":
      title = k
        ? "Advance a horse · #" +
          k +
          " selected for −" +
          Math.abs(s.q[0][3] ?? -2)
        : "Choose −2, then +2";
      each(
        (j) => live(j) && j != k,
        (j) => {
          for (const v of distances(k ? 2 : -2))
            add(
              "#" + j + (k ? " +" + v : " −" + Math.abs(v)),
              () => {
                if (!k) q("mixed", j, 1, v);
                else if (x)
                  moveGroup([
                    [k, first < 0 ? first : -2],
                    [j, v],
                  ]);
                else move(j, v);
              },
              { kind: "move", horse: j },
            );
        },
      );
      break;
    case "small":
      title = "Free $" + k + " bet";
      each(
        (j) => can(j) && j != x,
        (j) =>
          add(
            "#" + j,
            () => {
              gain(j, k);
              if (k == 2) q("small", 1, j);
            },
            { kind: "freeBet", horse: j },
          ),
      );
      break;
    case "three":
      title =
        "Advance three horses" +
        (k ? " · selected #" + k + (x ? ", #" + x : "") : "");
      each(
        (j) => live(j) && j != k && j != x,
        (j) => {
          for (const v of distances(1))
            add(
              "#" + j + " +" + v,
              () => {
                if (legacy) {
                  move(j, v);
                  if (!x) q("three", j, k);
                } else if (!x) q("three", j, k, v, first);
                else
                  moveGroup([
                    [j, v],
                    [k, first],
                    [x, second],
                  ]);
              },
              { kind: "move", horse: j },
            );
        },
      );
      break;
  }
  return title;
};
